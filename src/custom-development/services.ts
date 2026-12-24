import { defineService } from "@blocklienterprise/runtime";

// Your own APIs, declared once here. Screens read them with useServiceQuery() and
// write with useServiceMutation(); the SDK adds the base address, caching, loading
// and error states.
//
// auth: "member" sends the signed-in member's sign-in token (from your sign-in
// service, such as Clerk), so your server can check who is asking. Use "none" for
// public data.
//
// Put your API's address here (https only). While it's empty, screens that use it
// show a placeholder instead of calling anything.
export const myApi = defineService({ baseUrl: "", auth: "member" });
