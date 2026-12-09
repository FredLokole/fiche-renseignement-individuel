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
    'show.parent': { paramsTuple?: []; params?: {} }
    'add.parent': { paramsTuple?: []; params?: {} }
    'update.parent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.parent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.child': { paramsTuple?: []; params?: {} }
    'add.child': { paramsTuple?: []; params?: {} }
    'update.child': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.child': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.spouse': { paramsTuple?: []; params?: {} }
    'add.spouse': { paramsTuple?: []; params?: {} }
    'update.spouse': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.spouse': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.experience': { paramsTuple?: []; params?: {} }
    'add.experience': { paramsTuple?: []; params?: {} }
    'update.experience': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.experience': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.study': { paramsTuple?: []; params?: {} }
    'add.study': { paramsTuple?: []; params?: {} }
    'update.study': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.study': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.disciplinary': { paramsTuple?: []; params?: {} }
    'add.disciplinary': { paramsTuple?: []; params?: {} }
    'update.disciplinary': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.disciplinary': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.function': { paramsTuple?: []; params?: {} }
    'add.function': { paramsTuple?: []; params?: {} }
    'update.function': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.function': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.grade': { paramsTuple?: []; params?: {} }
    'add.grade': { paramsTuple?: []; params?: {} }
    'update.grade': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.grade': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.structure': { paramsTuple?: []; params?: {} }
    'add.structure': { paramsTuple?: []; params?: {} }
    'update.structure': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.structure': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.situation': { paramsTuple?: []; params?: {} }
    'add.situation': { paramsTuple?: []; params?: {} }
    'update.situation': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.situation': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.training': { paramsTuple?: []; params?: {} }
    'add.training': { paramsTuple?: []; params?: {} }
    'update.training': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.training': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.agent.training': { paramsTuple?: []; params?: {} }
    'add.agent.training': { paramsTuple?: []; params?: {} }
    'update.agent.training': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.agent.training': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.language': { paramsTuple?: []; params?: {} }
    'add.language': { paramsTuple?: []; params?: {} }
    'update.language': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.language': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.agent.language': { paramsTuple?: []; params?: {} }
    'add.agent.language': { paramsTuple?: []; params?: {} }
    'update.agent.language': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.agent.language': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.domain': { paramsTuple?: []; params?: {} }
    'add.domain': { paramsTuple?: []; params?: {} }
    'update.domain': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.domain': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.agent.expertise': { paramsTuple?: []; params?: {} }
    'add.agent.expertise': { paramsTuple?: []; params?: {} }
    'update.agent.expertise': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.agent.expertise': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.continent': { paramsTuple?: []; params?: {} }
    'add.continent': { paramsTuple?: []; params?: {} }
    'update.continent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.continent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.country': { paramsTuple?: []; params?: {} }
    'add.country': { paramsTuple?: []; params?: {} }
    'update.country': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.country': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.agent.country': { paramsTuple?: []; params?: {} }
    'add.agent.country': { paramsTuple?: []; params?: {} }
    'update.agent.country': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.agent.country': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.period': { paramsTuple?: []; params?: {} }
    'add.period': { paramsTuple?: []; params?: {} }
    'update.period': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.period': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.letter': { paramsTuple?: []; params?: {} }
    'add.letter': { paramsTuple?: []; params?: {} }
    'update.letter': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.letter': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.evaluation': { paramsTuple?: []; params?: {} }
    'add.evaluation': { paramsTuple?: []; params?: {} }
    'update.evaluation': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.evaluation': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.criterion': { paramsTuple?: []; params?: {} }
    'add.criterion': { paramsTuple?: []; params?: {} }
    'update.criterion': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.criterion': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'show.score': { paramsTuple?: []; params?: {} }
    'add.score': { paramsTuple?: []; params?: {} }
    'update.score': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.score': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'create.activities': { paramsTuple?: []; params?: {} }
    'notification.index': { paramsTuple?: []; params?: {} }
    'notification.read': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'notification.readAll': { paramsTuple?: []; params?: {} }
    'notification.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'notification.destroyAll': { paramsTuple?: []; params?: {} }
    'fiche_detail.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'edit_detail.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update_detail.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete_detail.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'dashboard.settings': { paramsTuple?: []; params?: {} }
    'settings.general': { paramsTuple?: []; params?: {} }
    'settings.general.update': { paramsTuple?: []; params?: {} }
    'settings.roles': { paramsTuple?: []; params?: {} }
    'settings.roles.update': { paramsTuple?: []; params?: {} }
    'settings.roles.store': { paramsTuple?: []; params?: {} }
    'settings.roles.updateRole': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.roles.delete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.users': { paramsTuple?: []; params?: {} }
    'settings.users.updateRole': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.users.toggleStatus': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.users.delete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.users.restore': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.users.deleted': { paramsTuple?: []; params?: {} }
    'settings.users.permanentlyDelete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.security': { paramsTuple?: []; params?: {} }
    'settings.security.password': { paramsTuple?: []; params?: {} }
    'settings.notifications': { paramsTuple?: []; params?: {} }
    'settings.notifications.global.update': { paramsTuple?: []; params?: {} }
    'settings.notifications.preferences.update': { paramsTuple?: []; params?: {} }
    'settings.notifications.modules.update': { paramsTuple?: []; params?: {} }
    'settings.notifications.history': { paramsTuple?: []; params?: {} }
    'settings.notifications.history.excel': { paramsTuple?: []; params?: {} }
    'settings.notifications.history.pdf': { paramsTuple?: []; params?: {} }
    'settings.notifications.history.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.preferences': { paramsTuple?: []; params?: {} }
    'settings.preferences.update': { paramsTuple?: []; params?: {} }
    'settings.preferences.theme.update': { paramsTuple?: []; params?: {} }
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
    'show.parent': { paramsTuple?: []; params?: {} }
    'show.child': { paramsTuple?: []; params?: {} }
    'show.spouse': { paramsTuple?: []; params?: {} }
    'show.experience': { paramsTuple?: []; params?: {} }
    'show.study': { paramsTuple?: []; params?: {} }
    'show.disciplinary': { paramsTuple?: []; params?: {} }
    'show.function': { paramsTuple?: []; params?: {} }
    'show.grade': { paramsTuple?: []; params?: {} }
    'show.structure': { paramsTuple?: []; params?: {} }
    'show.situation': { paramsTuple?: []; params?: {} }
    'show.training': { paramsTuple?: []; params?: {} }
    'show.agent.training': { paramsTuple?: []; params?: {} }
    'show.language': { paramsTuple?: []; params?: {} }
    'show.agent.language': { paramsTuple?: []; params?: {} }
    'show.domain': { paramsTuple?: []; params?: {} }
    'show.agent.expertise': { paramsTuple?: []; params?: {} }
    'show.continent': { paramsTuple?: []; params?: {} }
    'show.country': { paramsTuple?: []; params?: {} }
    'show.agent.country': { paramsTuple?: []; params?: {} }
    'show.period': { paramsTuple?: []; params?: {} }
    'show.letter': { paramsTuple?: []; params?: {} }
    'show.evaluation': { paramsTuple?: []; params?: {} }
    'show.criterion': { paramsTuple?: []; params?: {} }
    'show.score': { paramsTuple?: []; params?: {} }
    'create.activities': { paramsTuple?: []; params?: {} }
    'notification.index': { paramsTuple?: []; params?: {} }
    'fiche_detail.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'edit_detail.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'dashboard.settings': { paramsTuple?: []; params?: {} }
    'settings.general': { paramsTuple?: []; params?: {} }
    'settings.roles': { paramsTuple?: []; params?: {} }
    'settings.users': { paramsTuple?: []; params?: {} }
    'settings.users.deleted': { paramsTuple?: []; params?: {} }
    'settings.security': { paramsTuple?: []; params?: {} }
    'settings.notifications': { paramsTuple?: []; params?: {} }
    'settings.notifications.history': { paramsTuple?: []; params?: {} }
    'settings.notifications.history.excel': { paramsTuple?: []; params?: {} }
    'settings.notifications.history.pdf': { paramsTuple?: []; params?: {} }
    'settings.notifications.history.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.preferences': { paramsTuple?: []; params?: {} }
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
    'show.parent': { paramsTuple?: []; params?: {} }
    'show.child': { paramsTuple?: []; params?: {} }
    'show.spouse': { paramsTuple?: []; params?: {} }
    'show.experience': { paramsTuple?: []; params?: {} }
    'show.study': { paramsTuple?: []; params?: {} }
    'show.disciplinary': { paramsTuple?: []; params?: {} }
    'show.function': { paramsTuple?: []; params?: {} }
    'show.grade': { paramsTuple?: []; params?: {} }
    'show.structure': { paramsTuple?: []; params?: {} }
    'show.situation': { paramsTuple?: []; params?: {} }
    'show.training': { paramsTuple?: []; params?: {} }
    'show.agent.training': { paramsTuple?: []; params?: {} }
    'show.language': { paramsTuple?: []; params?: {} }
    'show.agent.language': { paramsTuple?: []; params?: {} }
    'show.domain': { paramsTuple?: []; params?: {} }
    'show.agent.expertise': { paramsTuple?: []; params?: {} }
    'show.continent': { paramsTuple?: []; params?: {} }
    'show.country': { paramsTuple?: []; params?: {} }
    'show.agent.country': { paramsTuple?: []; params?: {} }
    'show.period': { paramsTuple?: []; params?: {} }
    'show.letter': { paramsTuple?: []; params?: {} }
    'show.evaluation': { paramsTuple?: []; params?: {} }
    'show.criterion': { paramsTuple?: []; params?: {} }
    'show.score': { paramsTuple?: []; params?: {} }
    'create.activities': { paramsTuple?: []; params?: {} }
    'notification.index': { paramsTuple?: []; params?: {} }
    'fiche_detail.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'edit_detail.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'dashboard.settings': { paramsTuple?: []; params?: {} }
    'settings.general': { paramsTuple?: []; params?: {} }
    'settings.roles': { paramsTuple?: []; params?: {} }
    'settings.users': { paramsTuple?: []; params?: {} }
    'settings.users.deleted': { paramsTuple?: []; params?: {} }
    'settings.security': { paramsTuple?: []; params?: {} }
    'settings.notifications': { paramsTuple?: []; params?: {} }
    'settings.notifications.history': { paramsTuple?: []; params?: {} }
    'settings.notifications.history.excel': { paramsTuple?: []; params?: {} }
    'settings.notifications.history.pdf': { paramsTuple?: []; params?: {} }
    'settings.notifications.history.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.preferences': { paramsTuple?: []; params?: {} }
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
    'add.parent': { paramsTuple?: []; params?: {} }
    'add.child': { paramsTuple?: []; params?: {} }
    'add.spouse': { paramsTuple?: []; params?: {} }
    'add.experience': { paramsTuple?: []; params?: {} }
    'add.study': { paramsTuple?: []; params?: {} }
    'add.disciplinary': { paramsTuple?: []; params?: {} }
    'add.function': { paramsTuple?: []; params?: {} }
    'add.grade': { paramsTuple?: []; params?: {} }
    'add.structure': { paramsTuple?: []; params?: {} }
    'add.situation': { paramsTuple?: []; params?: {} }
    'add.training': { paramsTuple?: []; params?: {} }
    'add.agent.training': { paramsTuple?: []; params?: {} }
    'add.language': { paramsTuple?: []; params?: {} }
    'add.agent.language': { paramsTuple?: []; params?: {} }
    'add.domain': { paramsTuple?: []; params?: {} }
    'add.agent.expertise': { paramsTuple?: []; params?: {} }
    'add.continent': { paramsTuple?: []; params?: {} }
    'add.country': { paramsTuple?: []; params?: {} }
    'add.agent.country': { paramsTuple?: []; params?: {} }
    'add.period': { paramsTuple?: []; params?: {} }
    'add.letter': { paramsTuple?: []; params?: {} }
    'add.evaluation': { paramsTuple?: []; params?: {} }
    'add.criterion': { paramsTuple?: []; params?: {} }
    'add.score': { paramsTuple?: []; params?: {} }
    'notification.read': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'notification.readAll': { paramsTuple?: []; params?: {} }
    'notification.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'notification.destroyAll': { paramsTuple?: []; params?: {} }
    'settings.general.update': { paramsTuple?: []; params?: {} }
    'settings.roles.update': { paramsTuple?: []; params?: {} }
    'settings.roles.store': { paramsTuple?: []; params?: {} }
    'settings.roles.updateRole': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.roles.delete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.users.updateRole': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.users.toggleStatus': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.users.delete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.users.restore': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.users.permanentlyDelete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.security.password': { paramsTuple?: []; params?: {} }
    'settings.notifications.global.update': { paramsTuple?: []; params?: {} }
    'settings.notifications.preferences.update': { paramsTuple?: []; params?: {} }
    'settings.notifications.modules.update': { paramsTuple?: []; params?: {} }
    'settings.preferences.update': { paramsTuple?: []; params?: {} }
    'settings.preferences.theme.update': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'auth.logout': { paramsTuple?: []; params?: {} }
    'delete.nationality': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.supervisor': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.province': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.territory': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.sector': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.parent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.child': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.spouse': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.experience': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.study': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.disciplinary': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.function': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.grade': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.structure': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.situation': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.training': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.agent.training': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.language': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.agent.language': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.domain': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.agent.expertise': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.continent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.country': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.agent.country': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.period': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.letter': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.evaluation': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.criterion': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete.score': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'delete_detail.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PATCH: {
    'update.profil': { paramsTuple?: []; params?: {} }
    'update.nationality': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.supervisor': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.province': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.territory': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.sector': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.parent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.child': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.spouse': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.experience': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.study': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.disciplinary': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.function': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.grade': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.structure': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.situation': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.training': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.agent.training': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.language': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.agent.language': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.domain': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.agent.expertise': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.continent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.country': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.agent.country': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.period': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.letter': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.evaluation': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.criterion': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update.score': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'update_detail.agent': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}