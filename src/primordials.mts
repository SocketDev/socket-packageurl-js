/**
 * Capture built-in functions once so caller code cannot change which functions
 * run when validating or serializing package coordinates.
 */
import { Buffer } from 'node:buffer'

const bind = Function.prototype.bind.bind(Function.prototype.call)

export const ArrayIsArray = Array.isArray
export const ArrayPrototypeFilter = bind(Array.prototype.filter) as <T>(
  array: readonly T[],
  predicate: (value: T, index: number, array: readonly T[]) => unknown,
) => T[]
export const ArrayPrototypeFlatMap = bind(Array.prototype.flatMap) as <T, U>(
  array: readonly T[],
  map: (value: T, index: number, array: readonly T[]) => U | readonly U[],
) => U[]
export const ArrayPrototypeIncludes = bind(Array.prototype.includes) as <T>(
  array: readonly T[],
  value: T,
  start?: number,
) => boolean
export const ArrayPrototypeJoin = bind(Array.prototype.join) as (
  value: readonly unknown[],
  ...args: Parameters<typeof Array.prototype.join>
) => ReturnType<typeof Array.prototype.join>
export const ArrayPrototypeMap = bind(Array.prototype.map) as <T, U>(
  array: readonly T[],
  map: (value: T, index: number, array: readonly T[]) => U,
) => U[]
export const ArrayPrototypePush = bind(Array.prototype.push) as <T>(
  array: T[],
  ...values: T[]
) => number
export const ArrayPrototypeSlice = bind(Array.prototype.slice) as <T>(
  array: readonly T[],
  start?: number,
  end?: number,
) => T[]
export const ArrayPrototypeSome = bind(Array.prototype.some) as <T>(
  array: readonly T[],
  predicate: (value: T, index: number, array: readonly T[]) => unknown,
) => boolean
export const BufferByteLength = Buffer.byteLength
export const ErrorCtor = Error
export const JSONParse = JSON.parse
export const JSONStringify = JSON.stringify
export const MapCtor = Map
export const MathMin = Math.min
export const NumberPrototypeToString = bind(Number.prototype.toString) as (
  value: number,
  ...args: Parameters<typeof Number.prototype.toString>
) => ReturnType<typeof Number.prototype.toString>
export const ObjectCreate = Object.create
export const ObjectEntries = Object.entries
export const ObjectFreeze = Object.freeze
export const ObjectFromEntries = Object.fromEntries
export const ObjectIsFrozen = Object.isFrozen
export const ObjectKeys = Object.keys
export const ObjectValues = Object.values
export const ReflectApply = Reflect.apply
export const ReflectDefineProperty = Reflect.defineProperty
export const ReflectGetOwnPropertyDescriptor = Reflect.getOwnPropertyDescriptor
export const ReflectOwnKeys = Reflect.ownKeys
export const ReflectSetPrototypeOf = Reflect.setPrototypeOf
export const RegExpCtor = RegExp
export const RegExpPrototypeExec = bind(RegExp.prototype.exec) as (
  value: RegExp,
  ...args: Parameters<typeof RegExp.prototype.exec>
) => ReturnType<typeof RegExp.prototype.exec>
export const RegExpPrototypeTest = bind(RegExp.prototype.test) as (
  value: RegExp,
  ...args: Parameters<typeof RegExp.prototype.test>
) => ReturnType<typeof RegExp.prototype.test>
export const SetCtor = Set
export const StringFromCharCode = String.fromCharCode
export const StringPrototypeCharCodeAt = bind(String.prototype.charCodeAt) as (
  value: string,
  ...args: Parameters<typeof String.prototype.charCodeAt>
) => ReturnType<typeof String.prototype.charCodeAt>
export const StringPrototypeEndsWith = bind(String.prototype.endsWith) as (
  value: string,
  ...args: Parameters<typeof String.prototype.endsWith>
) => ReturnType<typeof String.prototype.endsWith>
export const StringPrototypeIncludes = bind(String.prototype.includes) as (
  value: string,
  ...args: Parameters<typeof String.prototype.includes>
) => ReturnType<typeof String.prototype.includes>
export const StringPrototypeIndexOf = bind(String.prototype.indexOf) as (
  value: string,
  ...args: Parameters<typeof String.prototype.indexOf>
) => ReturnType<typeof String.prototype.indexOf>
export const StringPrototypeLastIndexOf = bind(
  String.prototype.lastIndexOf,
) as (
  value: string,
  ...args: Parameters<typeof String.prototype.lastIndexOf>
) => ReturnType<typeof String.prototype.lastIndexOf>
export const StringPrototypePadStart = bind(String.prototype.padStart) as (
  value: string,
  ...args: Parameters<typeof String.prototype.padStart>
) => ReturnType<typeof String.prototype.padStart>
export const StringPrototypeReplace = bind(String.prototype.replace) as (
  text: string,
  search: string | RegExp,
  replacement: string | ((substring: string, ...args: unknown[]) => string),
) => string
export const StringPrototypeReplaceAll = bind(String.prototype.replaceAll) as (
  text: string,
  search: string | RegExp,
  replacement: string | ((substring: string, ...args: unknown[]) => string),
) => string
export const StringPrototypeSlice = bind(String.prototype.slice) as (
  value: string,
  ...args: Parameters<typeof String.prototype.slice>
) => ReturnType<typeof String.prototype.slice>
export const StringPrototypeSplit = bind(String.prototype.split) as (
  text: string,
  separator: string | RegExp,
  limit?: number,
) => string[]
export const StringPrototypeStartsWith = bind(String.prototype.startsWith) as (
  value: string,
  ...args: Parameters<typeof String.prototype.startsWith>
) => ReturnType<typeof String.prototype.startsWith>
export const StringPrototypeToLowerCase = bind(
  String.prototype.toLowerCase,
) as (
  value: string,
  ...args: Parameters<typeof String.prototype.toLowerCase>
) => ReturnType<typeof String.prototype.toLowerCase>
export const StringPrototypeToUpperCase = bind(
  String.prototype.toUpperCase,
) as (
  value: string,
  ...args: Parameters<typeof String.prototype.toUpperCase>
) => ReturnType<typeof String.prototype.toUpperCase>
export const StringPrototypeTrim = bind(String.prototype.trim) as (
  value: string,
  ...args: Parameters<typeof String.prototype.trim>
) => ReturnType<typeof String.prototype.trim>
export const SyntaxErrorCtor = SyntaxError
export const URLCtor = URL
export const URLSearchParamsCtor = URLSearchParams
export const WeakSetCtor = WeakSet
export { decodeUri as decodeURIComponent, encodeUri as encodeURIComponent }

const decodeUri = globalThis.decodeURIComponent
const encodeUri = globalThis.encodeURIComponent
const arraySort = bind(Array.prototype.sort) as <T>(
  array: T[],
  compare?: (a: T, b: T) => number,
) => T[]

export function arrayToSorted<T>(
  array: readonly T[],
  compare?: (a: T, b: T) => number,
): T[] {
  return arraySort(ArrayPrototypeSlice(array), compare)
}
