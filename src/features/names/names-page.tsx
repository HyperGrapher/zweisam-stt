import { type FormEvent, useMemo, useState } from "react";
import { PenIcon, PlusIcon } from "#/components/icons";
import { ROW_BUTTON, Rows, SubPage } from "#/components/sub-page";
import { say, sayWithUndo } from "#/components/toaster";
import { Alert } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { Sheet } from "#/components/ui/dialog";
import { Input } from "#/components/ui/input";
import { Skeleton } from "#/components/ui/skeleton";
import { useCopy } from "#/features/auth/viewer";
import { MAX_PHRASE, MAX_PHRASES } from "../../../convex/lib/limits";
import { type Phrase, useChangePhrases, usePhrases } from "./use-phrases";

export function NamesPage() {
	const t = useCopy();
	const rows = usePhrases();
	const [open, setOpen] = useState<Phrase | "new">();
	const sorted = useMemo(
		() => rows && [...rows].sort((a, b) => a.tr.localeCompare(b.tr, "tr")),
		[rows],
	);
	const full = (rows?.length ?? 0) >= MAX_PHRASES;

	return (
		<SubPage
			title={t.names}
			parent="/settings"
			action={
				rows &&
				rows.length > 0 &&
				!full && (
					<Button
						variant="ghost"
						size="icon"
						className="text-foreground"
						aria-label={t.add}
						title={t.add}
						onClick={() => setOpen("new")}
					>
						<PlusIcon />
					</Button>
				)
			}
		>
			{sorted?.length === 0 ? (
				<div className="rise-children m-auto grid max-w-75 justify-items-center gap-2 rounded-[28px] bg-card/90 px-6 py-7 text-center shadow-(--shadow-float)">
					<b className="text-[20px] leading-[1.2]">{t.noNames}</b>
					<p className="text-muted-foreground">{t.noNamesText}</p>
					<Button className="mt-1" onClick={() => setOpen("new")}>
						<PlusIcon size={20} />
						{t.add}
					</Button>
				</div>
			) : (
				<>
					<p className="px-1 text-muted-foreground">{t.namesIntro}</p>
					{full && <Alert variant="warning">{t.listFull}</Alert>}
					{sorted ? (
						<Rows>
							{sorted.map((row) => (
								<button
									key={row._id}
									type="button"
									className={ROW_BUTTON}
									onClick={() => setOpen(row)}
								>
									<span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
										<b lang="tr" className="font-semibold">
											{row.tr}
										</b>
										<small className="block text-[14px] text-muted-foreground">
											<span lang="de">{row.de}</span>
											{row.note && ` · ${row.note}`}
										</small>
									</span>
									<PenIcon size={18} />
								</button>
							))}
						</Rows>
					) : (
						<Skeleton className="h-42 flex-none" />
					)}
				</>
			)}
			{open && (
				<WordSheet
					row={open === "new" ? undefined : open}
					onClose={() => setOpen(undefined)}
				/>
			)}
		</SubPage>
	);
}

function WordSheet({
	row,
	onClose,
}: {
	row: Phrase | undefined;
	onClose: () => void;
}) {
	const t = useCopy();
	const { save, remove } = useChangePhrases();
	const failed = () => say(t.notSaved);

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		const read = (name: string) => String(data.get(name)).trim();
		const [tr, de, note] = [read("tr"), read("de"), read("note")];
		if (!tr || !de) return;
		save({ id: row?._id, tr, de, note: note || undefined }).catch(failed);
		onClose();
	}

	function discard() {
		if (!row) return;
		const { _id: id, tr, de, note } = row;
		remove({ id }).catch(failed);
		onClose();
		sayWithUndo(t.wordDeleted, t.undo, () => {
			save({ tr, de, note }).catch(failed);
		});
	}

	return (
		<Sheet
			title={t.names}
			onClose={onClose}
			action={
				row && (
					<Button
						variant="ghost"
						size="sm"
						className="-my-2.5 text-destructive not-aria-disabled:hover:bg-destructive-tint"
						onClick={discard}
					>
						{t.delete}
					</Button>
				)
			}
		>
			<form onSubmit={submit} className="grid gap-3.5">
				{(["tr", "de", "note"] as const).map((name) => (
					<label
						key={name}
						htmlFor={`word-${name}`}
						className="grid gap-1.5 text-[15px] font-semibold"
					>
						{{ tr: t.turkish, de: t.german, note: t.note }[name]}
						<Input
							id={`word-${name}`}
							name={name}
							lang={name === "note" ? undefined : name}
							defaultValue={row?.[name]}
							maxLength={MAX_PHRASE}
							required={name !== "note"}
							autoCapitalize="none"
							autoComplete="off"
						/>
					</label>
				))}
				<div className="flex items-center gap-2.5">
					<Button type="button" variant="outline" onClick={onClose}>
						{t.cancel}
					</Button>
					<Button type="submit" className="flex-1">
						{t.save}
					</Button>
				</div>
			</form>
		</Sheet>
	);
}
