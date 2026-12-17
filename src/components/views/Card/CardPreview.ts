import { ensureElement } from "../../../utils/utils"
import { CardWithImage } from "./CardWithImage"

interface ICardPreview {
    text: string,
    canAddToCart: boolean,
    buttonText: string
}

interface ICardPreviewActions {
    onClick(): void
}

export class CardPreview extends CardWithImage<ICardPreview> {
    protected textElement: HTMLElement
    protected toBasketButtonElement: HTMLButtonElement

    constructor(container: HTMLElement, actions: ICardPreviewActions) {
        super(container)

        this.textElement = ensureElement<HTMLElement>('.card__text', this.container)
        this.toBasketButtonElement = ensureElement<HTMLButtonElement>('.card__button', this.container)
        this.toBasketButtonElement.addEventListener('click', actions.onClick)
    }

    set text(value: string) {
        this.textElement.textContent = value
    }

    set canAddToCart(value: boolean) {
        this.toBasketButtonElement.disabled = !value
    }

    set buttonText(value: string) {
        this.toBasketButtonElement.textContent = value
    }
}