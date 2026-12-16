import { ensureElement } from "../../../utils/utils"
import { CardWithImage } from "./CardWithImage"

interface ICardPreview {
    text: string
}

interface ICardPreviewActions {
    onClick(): void
}

export class CardPreview extends CardWithImage<ICardPreview> {
    protected textElement: HTMLElement
    protected toBasketButton: HTMLButtonElement

    constructor(container: HTMLElement, actions: ICardPreviewActions) {
        super(container)

        this.textElement = ensureElement<HTMLElement>('.card__text', this.container)
        this.toBasketButton = ensureElement<HTMLButtonElement>('.card__button', this.container)
        this.toBasketButton.addEventListener('click', actions.onClick)
    }

    set text(value: string) {
        this.textElement.textContent = value
    }
}