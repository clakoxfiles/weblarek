import { ensureElement } from "../../../utils/utils"
import { Card } from './Card'
import { categoryMap } from "../../../utils/constants";

interface ICardWithImage {
    image: string,
    category: string
}

export abstract class CardWithImage<T> extends Card<T & ICardWithImage> {
    protected imageElement: HTMLImageElement
    protected categoryElement: HTMLElement

    constructor(container: HTMLElement) {
        super(container)

        this.imageElement = ensureElement<HTMLImageElement>('.card__image', this.container)
        this.categoryElement = ensureElement<HTMLElement>('.card__category', this.container)
    }

    set image(src: string) {
        this.imageElement.setAttribute('src', src)
    }

    set category(value: string) {
        const categoryClass = Object.hasOwn(categoryMap, value)
            ? categoryMap[value as keyof typeof categoryMap]
            : categoryMap['другое']

        const allClassesArray = Object.values(categoryMap)
        
        this.categoryElement.textContent = value
        
        allClassesArray.forEach(category => {
            this.categoryElement.classList.remove(category)
        })

        this.categoryElement.classList.add(categoryClass)
    }
}