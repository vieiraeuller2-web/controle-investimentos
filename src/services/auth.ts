import { storage } from './storage'

export const auth = {
  getToken: () => storage.getToken(),
  isAuthenticated: () => Boolean(storage.getToken() && storage.getUsuario()),
  getUsuario: () => storage.getUsuario(),
  limparSessao: () => storage.limparAutenticacao(),
}
