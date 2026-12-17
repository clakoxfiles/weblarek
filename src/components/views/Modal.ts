import { Component } from "../base/Component";
import { IEvents } from "../base/Events";
import { ensureElement } from "../../utils/utils"

interface IModal {
    content: HTMLElement,
    isOpen: boolean
}

export class Modal extends Component<IModal> {
    protected closeButtonElement: HTMLButtonElement
    protected contentContainerElement: HTMLElement

    constructor(protected events: IEvents, container: HTMLElement) {
        super(container)

        this.closeButtonElement = ensureElement<HTMLButtonElement>('.modal__close', this.container)
        this.contentContainerElement = ensureElement<HTMLElement>('.modal__content', this.container)

        this.closeButtonElement.addEventListener('click', () => this.events.emit('modal:closed'))
        this.container.addEventListener('click', e => { if (e.target === this.container) this.events.emit('modal:closed') })
    }

    set content(element: HTMLElement) {
        this.contentContainerElement.replaceChildren(element)
    }

    set isOpen(value: boolean) {
        this.container.classList.toggle('modal_active', value)
    }
}