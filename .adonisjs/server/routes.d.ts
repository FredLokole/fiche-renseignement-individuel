import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'welcome': { paramsTuple?: []; params?: {} }
    'auth.signup': { paramsTuple?: []; params?: {} }
    'auth.signup.store': { paramsTuple?: []; params?: {} }
    'auth.verify': { paramsTuple?: []; params?: {} }
    'auth.verify.store': { paramsTuple?: []; params?: {} }
    'auth.resend.otp': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.login.store': { paramsTuple?: []; params?: {} }
    'auth.forgot': { paramsTuple?: []; params?: {} }
    'auth.forgot.store': { paramsTuple?: []; params?: {} }
    'auth.verify.reset': { paramsTuple?: []; params?: {} }
    'auth.verify.reset.store': { paramsTuple?: []; params?: {} }
    'auth.resend.reset': { paramsTuple?: []; params?: {} }
    'auth.reset': { paramsTuple?: []; params?: {} }
    'auth.reset.store': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'auth.logout': { paramsTuple?: []; params?: {} }
    'show.profil': { paramsTuple?: []; params?: {} }
    'update.profil': { paramsTuple?: []; params?: {} }
    'show.nationality': { paramsTuple?: []; params?: {} }
    'ajout.nationality': { paramsTuple?: []; params?: {} }
    'update.nationality': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.nationality': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'welcome': { paramsTuple?: []; params?: {} }
    'auth.signup': { paramsTuple?: []; params?: {} }
    'auth.verify': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.forgot': { paramsTuple?: []; params?: {} }
    'auth.verify.reset': { paramsTuple?: []; params?: {} }
    'auth.reset': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'show.profil': { paramsTuple?: []; params?: {} }
    'show.nationality': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'welcome': { paramsTuple?: []; params?: {} }
    'auth.signup': { paramsTuple?: []; params?: {} }
    'auth.verify': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.forgot': { paramsTuple?: []; params?: {} }
    'auth.verify.reset': { paramsTuple?: []; params?: {} }
    'auth.reset': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'show.profil': { paramsTuple?: []; params?: {} }
    'show.nationality': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'auth.signup.store': { paramsTuple?: []; params?: {} }
    'auth.verify.store': { paramsTuple?: []; params?: {} }
    'auth.resend.otp': { paramsTuple?: []; params?: {} }
    'auth.login.store': { paramsTuple?: []; params?: {} }
    'auth.forgot.store': { paramsTuple?: []; params?: {} }
    'auth.verify.reset.store': { paramsTuple?: []; params?: {} }
    'auth.resend.reset': { paramsTuple?: []; params?: {} }
    'auth.reset.store': { paramsTuple?: []; params?: {} }
    'ajout.nationality': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'auth.logout': { paramsTuple?: []; params?: {} }
    'delete.nationality': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PATCH: {
    'update.profil': { paramsTuple?: []; params?: {} }
    'update.nationality': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}