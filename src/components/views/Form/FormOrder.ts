import { Form } from "./Form";
import { ensureElement } from "../../../utils/utils"
import { IEvents } from "../../base/Events";
import { TPayment } from "../../../types";

interface IFormOrder {
    payment: TPayment,
    address: string
}

export class FormOrder extends Form<IFormOrder> {
    protected cardButtonElement: HTMLButtonElement
    protected cashButtonElement: HTMLButtonElement
    protected addressElement: HTMLInputElement

    constructor(protected events: IEvents, container: HTMLElement) {
        super(events, container)

        this.cardButtonElement = ensureElement<HTMLButtonElement>('button[name="card"]', this.container)
        this.cashButtonElement = ensureElement<HTMLButtonElement>('button[name="cash"]', this.container)
        this.addressElement = ensureElement<HTMLInputElement>('input[name="address"]', this.container)

        const onPaymentClick = (payment: TPayment): void => this.events.emit('order:payment-clicked', { payment })

        this.cardButtonElement.addEventListener('click', () => onPaymentClick('card'))
        this.cashButtonElement.addEventListener('click', () => onPaymentClick('cash'))
    }

    set payment(value: TPayment) {
        this.cardButtonElement.classList.toggle('button_alt-active', value === 'card')
        this.cashButtonElement.classList.toggle('button_alt-active', value === 'cash')
    }

    set address(value: string) {
        this.addressElement.value = value
    }
}