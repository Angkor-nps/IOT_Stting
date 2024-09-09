
export interface IUserAccount{
    user :string
    expire : Date
}
export const encode = (json: IUserAccount) => window.btoa(JSON.stringify(json));
export const decode = (str: string | null) => { /*console.log(str);*/return str && JSON.parse(window.atob(str!)); }

