import { Component } from "../base/Component";
import { IEvents } from "../base/Events";
import { ensureElement } from "../../utils/utils"

interface IBasket {
    basketList: HTMLElement[],
    basketSum: number,
    canOrder: boolean
}

export class Basket extends Component<IBasket> {
    protected basketListElement: HTMLElement
    protected basketButtonElement: HTMLButtonElement
    protected basketSumElement: HTMLElement

    constructor(protected events: IEvents, container: HTMLElement) {
        super(container)

        this.basketListElement = ensureElement<HTMLElement>('.basket__list', this.container)
        this.basketButtonElement = ensureElement<HTMLButtonElement>('.basket__button', this.container)
        this.basketSumElement = ensureElement<HTMLElement>('.basket__price', this.container)

        this.basketButtonElement.addEventListener('click', () => this.events.emit('basket:checkout-clicked'))
    }

    set basketList(elements: HTMLElement[]) {
        this.basketListElement.replaceChildren(...elements)
    }

    set basketSum(value: number) {
        this.basketSumElement.textContent = `${value} синапсов`
    }

    set canOrder(value: boolean) {
        this.basketButtonElement.disabled = !value
    }
}