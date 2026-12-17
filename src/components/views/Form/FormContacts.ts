import { Form } from "./Form";
import { ensureElement } from "../../../utils/utils"
import { IEvents } from "../../base/Events";

interface IFormContacts {
    email: string,
    phone: string
}

export class FormContacts extends Form<IFormContacts> {
    protected emailElement: HTMLInputElement
    protected phoneElement: HTMLInputElement

    constructor(protected events: IEvents, container: HTMLElement) {
        super(events, container)

        this.emailElement = ensureElement<HTMLInputElement>('input[name="email"]', this.container)
        this.phoneElement = ensureElement<HTMLInputElement>('input[name="phone"]', this.container)     
    }

    set email(value: string) {
        this.emailElement.value = value
    }

    set phone(value: string) {
        this.phoneElement.value = value
    }
}