import { ensureElement } from "../../../utils/utils"
import { Card } from "./Card"

interface ICardBasket {
    index: number
}

interface ICardBasketActions {
    onClick(): void
}

export class CardBasket extends Card<ICardBasket> {
    protected itemIndexElement: HTMLElement
    protected deleteButtonElement: HTMLButtonElement

    constructor(container: HTMLElement, actions: ICardBasketActions) {
        super(container)

        this.itemIndexElement = ensureElement<HTMLElement>('.basket__item-index', this.container)
        this.deleteButtonElement = ensureElement<HTMLButtonElement>('.basket__item-delete', this.container)
    
        this.deleteButtonElement.addEventListener('click', actions.onClick)
    }

    set index(value: number) {
        this.itemIndexElement.textContent = String(value)
    }
}