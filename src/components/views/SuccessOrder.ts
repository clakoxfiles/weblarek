import { Component } from "../base/Component";
import { IEvents } from "../base/Events";
import { ensureElement } from "../../utils/utils"

interface ISuccessOrder {
    orderSum: number
}

export class SuccessOrder extends Component<ISuccessOrder> {
    protected orderDescriptionElement: HTMLElement
    protected closeButtonElement: HTMLButtonElement

    constructor(protected events: IEvents, container: HTMLElement) {
        super(container)

        this.orderDescriptionElement = ensureElement<HTMLElement>('.order-success__description', this.container)
        this.closeButtonElement = ensureElement<HTMLButtonElement>('.order-success__close', this.container)

        this.closeButtonElement.addEventListener('click', () => this.events.emit('success-order:closed'))
    }

    set orderSum(value: number) {
        this.orderDescriptionElement.textContent = `Списано ${value} синапсов`
    }
}