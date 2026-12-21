import { Component } from "../../base/Component";
import { ensureElement } from "../../../utils/utils"

interface ICard {
    title: string,
    price: string
}

export abstract class Card<T> extends Component<T & ICard> {
    protected titleElement: HTMLElement
    protected priceElement: HTMLElement

    constructor(container: HTMLElement) {
        super(container)

        this.titleElement = ensureElement<HTMLElement>('.card__title', this.container)
        this.priceElement = ensureElement<HTMLElement>('.card__price', this.container)
    }

    set title(value: string) {
        this.titleElement.textContent = value
    }

    set price(value: string) {
        // if (value === null) {
        //     this.priceElement.textContent = `Бесценно` 
        // } else {
        //     this.priceElement.textContent = `${value} синапсов`
        // }

        this.priceElement.textContent = `${value}`
    }
}