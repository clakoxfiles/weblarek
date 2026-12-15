import { Component } from "../base/Component";

interface IGallery {
    catalog: HTMLElement[]
}

export class Gallery extends Component<IGallery> {
    set catalog(elements: HTMLElement[]) {
        this.container.replaceChildren(...elements)
    }
}