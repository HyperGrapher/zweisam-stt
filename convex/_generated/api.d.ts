/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as avatars from "../avatars.js";
import type * as lib_limits from "../lib/limits.js";
import type * as lib_person from "../lib/person.js";
import type * as lib_push from "../lib/push.js";
import type * as lib_scores from "../lib/scores.js";
import type * as messages from "../messages.js";
import type * as phrases from "../phrases.js";
import type * as push from "../push.js";
import type * as pushSend from "../pushSend.js";
import type * as settings from "../settings.js";
import type * as signIn from "../signIn.js";
import type * as translate from "../translate.js";
import type * as translators_deepl from "../translators/deepl.js";
import type * as translators_gemma from "../translators/gemma.js";
import type * as translators_index from "../translators/index.js";
import type * as translators_request from "../translators/request.js";
import type * as translators_split from "../translators/split.js";
import type * as translators_types from "../translators/types.js";
import type * as usage from "../usage.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  avatars: typeof avatars;
  "lib/limits": typeof lib_limits;
  "lib/person": typeof lib_person;
  "lib/push": typeof lib_push;
  "lib/scores": typeof lib_scores;
  messages: typeof messages;
  phrases: typeof phrases;
  push: typeof push;
  pushSend: typeof pushSend;
  settings: typeof settings;
  signIn: typeof signIn;
  translate: typeof translate;
  "translators/deepl": typeof translators_deepl;
  "translators/gemma": typeof translators_gemma;
  "translators/index": typeof translators_index;
  "translators/request": typeof translators_request;
  "translators/split": typeof translators_split;
  "translators/types": typeof translators_types;
  usage: typeof usage;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
