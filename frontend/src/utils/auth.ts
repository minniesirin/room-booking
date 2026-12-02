const TOKEN_KEY = 'token'
const AUTH_CHANGE_EVENT = 'auth-change'

export function getToken(){
    return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string){
    localStorage.setItem(TOKEN_KEY, token)
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT))
}

export function clearToken(){
    localStorage.removeItem(TOKEN_KEY)
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT))
}

export function subscribeAuthChange(callback: () => void){
    const handler = () => callback()
    window.addEventListener(AUTH_CHANGE_EVENT, handler)
    window.addEventListener('storage', handler)

    return () => {
        window.removeEventListener(AUTH_CHANGE_EVENT, handler)
        window.removeEventListener('storage', handler)
    }
}