import { useAction, useMutation } from "convex/react";
import {
	type PointerEvent,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { Spinner } from "#/components/spinner";
import { ROW, Rows } from "#/components/sub-page";
import { say } from "#/components/toaster";
import { Button } from "#/components/ui/button";
import { Sheet } from "#/components/ui/dialog";
import { useCopy, useViewer } from "#/features/auth/viewer";
import { api } from "../../../convex/_generated/api";
import { Avatar, useAvatars } from "./avatar";
import { type Crop, drag, keepInside, MAX_ZOOM, sideOf } from "./crop";

/** Sharp enough for the settings page on a phone with a fine screen. */
const SIZE = 320;
/** Enough to zoom in, and small enough to move smoothly on an old phone. */
const WORKING_SIZE = 1280;

/** My own picture in the settings. */
export function PhotoRow() {
	const t = useCopy();
	const me = useViewer().person ?? "burak";
	const has = useAvatars()[me] !== null;
	const input = useRef<HTMLInputElement>(null);
	const [picture, setPicture] = useState<HTMLCanvasElement>();
	const remove = useMutation(api.avatars.remove);

	async function choose(file: File | undefined) {
		if (!file) return;
		try {
			setPicture(await open(file));
		} catch {
			say(t.photoFailed);
		}
	}

	return (
		<Rows>
			<div className={ROW}>
				<Avatar person={me} size={52} className="my-1 mr-1" />
				<b className="flex-1 font-semibold">{t.myPhoto}</b>
				<div className="-mr-2 flex min-w-0 flex-wrap justify-end">
					{has && (
						<Button
							variant="ghost"
							size="sm"
							onClick={() => remove({}).catch(() => say(t.notSaved))}
						>
							{t.removePhoto}
						</Button>
					)}
					<Button
						variant="ghost"
						size="sm"
						onClick={() => input.current?.click()}
					>
						{has ? t.changePhoto : t.choosePhoto}
					</Button>
				</div>
				<input
					ref={input}
					type="file"
					accept="image/*"
					hidden
					onChange={(event) => {
						void choose(event.target.files?.[0]);
						event.target.value = ""; // the same file may be chosen again
					}}
				/>
			</div>
			{picture && (
				<CropSheet picture={picture} onClose={() => setPicture(undefined)} />
			)}
		</Rows>
	);
}

/** Reads any picture the phone knows and makes it a handy size. */
async function open(file: File): Promise<HTMLCanvasElement> {
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(
		1,
		WORKING_SIZE / Math.max(bitmap.width, bitmap.height),
	);
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(bitmap.width * scale));
	canvas.height = Math.max(1, Math.round(bitmap.height * scale));
	const context = canvas.getContext("2d");
	if (!context) throw new Error("No canvas");
	context.fillStyle = "white"; // behind transparent pictures
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.imageSmoothingQuality = "high";
	context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();
	return canvas;
}

function draw(to: HTMLCanvasElement, picture: HTMLCanvasElement, crop: Crop) {
	const context = to.getContext("2d");
	if (!context) return;
	const side = sideOf(picture, crop.zoom);
	context.imageSmoothingQuality = "high";
	context.drawImage(
		picture,
		crop.x * picture.width - side / 2,
		crop.y * picture.height - side / 2,
		side,
		side,
		0,
		0,
		to.width,
		to.height,
	);
}

/** Drawing it again also leaves out where and when the photo was taken. */
async function toJpeg(picture: HTMLCanvasElement, crop: Crop) {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = SIZE;
	draw(canvas, picture, crop);
	const blob = await new Promise<Blob | null>((resolve) =>
		canvas.toBlob(resolve, "image/jpeg", 0.88),
	);
	if (!blob) throw new Error("No picture");
	return blob.arrayBuffer();
}

const ARROWS: Record<string, [number, number]> = {
	ArrowLeft: [0.05, 0],
	ArrowRight: [-0.05, 0],
	ArrowUp: [0, 0.05],
	ArrowDown: [0, -0.05],
};

function CropSheet({
	picture,
	onClose,
}: {
	picture: HTMLCanvasElement;
	onClose: () => void;
}) {
	const t = useCopy();
	const upload = useAction(api.avatars.upload);
	const view = useRef<HTMLCanvasElement>(null);
	const fingers = useRef(new Map<number, { x: number; y: number }>());
	const [busy, setBusy] = useState(false);
	const [crop, setCrop] = useState(() =>
		// In an upright photo the face is mostly in the upper half.
		keepInside(picture, { x: 0.5, y: 0.4, zoom: 1 }),
	);
	const mounted = useRef(true);
	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
		};
	}, []);

	useLayoutEffect(() => {
		if (view.current) draw(view.current, picture, crop);
	}, [picture, crop]);

	function move(event: PointerEvent<HTMLCanvasElement>) {
		const all = fingers.current;
		const before = all.get(event.pointerId);
		if (!before) return;
		const now = { x: event.clientX, y: event.clientY };
		const width = event.currentTarget.clientWidth;
		const other = [...all].find(([id]) => id !== event.pointerId)?.[1];
		const far = (from: typeof now) =>
			other ? Math.hypot(from.x - other.x, from.y - other.y) : 1;
		const closer = far(now) / Math.max(1, far(before));
		all.set(event.pointerId, now);
		// With two fingers each of them moves the picture half the way.
		const share = 1 / (width * all.size);
		setCrop((crop) =>
			drag(
				picture,
				keepInside(picture, { ...crop, zoom: crop.zoom * closer }),
				(now.x - before.x) * share,
				(now.y - before.y) * share,
			),
		);
	}
	const lift = (event: PointerEvent) => fingers.current.delete(event.pointerId);

	async function save() {
		if (busy) return;
		setBusy(true);
		try {
			if (!navigator.onLine) throw new Error("Offline");
			await upload({ image: await toJpeg(picture, crop) });
			if (mounted.current) onClose();
		} catch {
			if (mounted.current) setBusy(false);
			say(t.photoFailed);
		}
	}

	return (
		<Sheet title={t.adjustPhoto} onClose={onClose}>
			<canvas
				ref={view}
				width={SIZE * 2}
				height={SIZE * 2}
				tabIndex={0}
				role="img"
				aria-label={t.adjustPhoto}
				onPointerDown={(event) => {
					event.currentTarget.setPointerCapture(event.pointerId);
					fingers.current.set(event.pointerId, {
						x: event.clientX,
						y: event.clientY,
					});
				}}
				onPointerMove={move}
				onPointerUp={lift}
				onPointerCancel={lift}
				onKeyDown={(event) => {
					const step = ARROWS[event.key];
					if (!step) return;
					event.preventDefault();
					setCrop((crop) => drag(picture, crop, ...step));
				}}
				className="mx-auto size-60 cursor-grab touch-none rounded-full bg-muted active:cursor-grabbing"
			/>
			<label htmlFor="zoom" className="grid gap-1.5 text-[15px] font-semibold">
				{t.zoom}
				<input
					id="zoom"
					type="range"
					min={1}
					max={MAX_ZOOM}
					step={0.01}
					value={crop.zoom}
					onChange={(event) => {
						const zoom = event.target.valueAsNumber;
						setCrop((crop) => keepInside(picture, { ...crop, zoom }));
					}}
					className="h-11 w-full cursor-pointer accent-primary"
				/>
			</label>
			<div className="flex items-center gap-2.5">
				<Button variant="outline" onClick={onClose}>
					{t.cancel}
				</Button>
				<Button className="flex-1" aria-disabled={busy} onClick={save}>
					{busy && <Spinner />}
					{t.save}
				</Button>
			</div>
		</Sheet>
	);
}
