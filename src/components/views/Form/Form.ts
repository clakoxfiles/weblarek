import { Component } from "../../base/Component";
import { ensureElement } from "../../../utils/utils"
import { IEvents } from "../../base/Events";

import { IFormInput } from "../../../types";

interface IForm {
    isValid: boolean,
    errors: string
}

export abstract class Form<T> extends Component<T & IForm> {
    protected submitButtonElement: HTMLButtonElement
    protected formErrorsElement: HTMLElement

    constructor(protected events: IEvents, container: HTMLElement) {
        super(container)

        this.submitButtonElement = ensureElement<HTMLButtonElement>('.button[type="submit"]', this.container)
        this.formErrorsElement = ensureElement<HTMLElement>('.form__errors', this.container)
        
        const formName = this.container.getAttribute('name')

        this.container.addEventListener('submit', (e) => {
            e.preventDefault()
            this.events.emit(`${formName}:submitted`)
        })

        this.container.addEventListener('input', (e) => {
            if (!(e.target instanceof HTMLInputElement)) return
            if (e.target.name !== 'address' && e.target.name !== 'email' && e.target.name !== 'phone') return

            this.events.emit<IFormInput>(`${formName}:input`, { field: e.target.name, value: e.target.value })
        })
    }

    set isValid(value: boolean) {
        this.submitButtonElement.disabled = !value
    }

    set errors(value: string) {
        this.formErrorsElement.textContent = value
    }
}