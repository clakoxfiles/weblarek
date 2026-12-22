export type ApiPostMethods = 'POST' | 'PUT' | 'DELETE';

export interface IApi {
    get<T extends object>(uri: string): Promise<T>;
    post<T extends object>(uri: string, data: object, method?: ApiPostMethods): Promise<T>;
}

export type TPayment = 'card' | 'cash' | ''
export type ValidationErrors = Partial<Record<keyof IBuyer, string>>
export type TFormName = Exclude<keyof IBuyer, 'payment'>

export interface IProduct {
    id: string
    title: string
    image: string
    category: string
    price: number | null
    description: string
}

export interface IBuyer {
    payment: TPayment
    address: string
    email: string
    phone: string
}

export interface IProductList {
    total: number
    items: IProduct[]
}

export interface IOrderRequest extends IBuyer {
    total: number
    items: string[]
}

export interface IOrderSuccess {
    id: string
    total: number
}

export interface IFormInput {
    field: TFormName,
    value: string
}