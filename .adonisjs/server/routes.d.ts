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
    'show.supervisor': { paramsTuple?: []; params?: {} }
    'add.supervisor': { paramsTuple?: []; params?: {} }
    'update.supervisor': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.supervisor': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.province': { paramsTuple?: []; params?: {} }
    'add.province': { paramsTuple?: []; params?: {} }
    'update.province': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.province': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.territory': { paramsTuple?: []; params?: {} }
    'add.territory': { paramsTuple?: []; params?: {} }
    'update.territory': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.territory': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.sector': { paramsTuple?: []; params?: {} }
    'add.sector': { paramsTuple?: []; params?: {} }
    'update.sector': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.sector': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.agent': { paramsTuple?: []; params?: {} }
    'details.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'add.agent': { paramsTuple?: []; params?: {} }
    'update.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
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
    'show.supervisor': { paramsTuple?: []; params?: {} }
    'show.province': { paramsTuple?: []; params?: {} }
    'show.territory': { paramsTuple?: []; params?: {} }
    'show.sector': { paramsTuple?: []; params?: {} }
    'show.agent': { paramsTuple?: []; params?: {} }
    'details.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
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
    'show.supervisor': { paramsTuple?: []; params?: {} }
    'show.province': { paramsTuple?: []; params?: {} }
    'show.territory': { paramsTuple?: []; params?: {} }
    'show.sector': { paramsTuple?: []; params?: {} }
    'show.agent': { paramsTuple?: []; params?: {} }
    'details.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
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
    'add.supervisor': { paramsTuple?: []; params?: {} }
    'add.province': { paramsTuple?: []; params?: {} }
    'add.territory': { paramsTuple?: []; params?: {} }
    'add.sector': { paramsTuple?: []; params?: {} }
    'add.agent': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'auth.logout': { paramsTuple?: []; params?: {} }
    'delete.nationality': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.supervisor': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.province': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.territory': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.sector': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PATCH: {
    'update.profil': { paramsTuple?: []; params?: {} }
    'update.nationality': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.supervisor': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.province': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.territory': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.sector': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}