import { CardWithImage } from "./CardWithImage"

interface ICardCatalogActions {
    onClick(): void
}

export class CardCatalog extends CardWithImage<unknown> {
    constructor(container: HTMLElement, actions: ICardCatalogActions) {
        super(container)
        this.container.addEventListener('click', actions.onClick)
    }
}