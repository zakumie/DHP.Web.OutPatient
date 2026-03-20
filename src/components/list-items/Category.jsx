import React, { Component } from 'react';
import './Category.css';


export class Category extends Component {

    render() {
        return (<div className="list-group-item list-group-item-action flex-column align-items-start padding-5">
            <div className="d-flex w-100 justify-content-between">
                <span className="mb-1"><span className="categroy-color" style={{ backgroundColor: 'var(--' + this.props.categoryName.toLocaleLowerCase() + ')' }}>&nbsp;</span><span>{this.props.categoryName.match(/[A-Z][a-z]+|[0-9]+/g).join(" ").toUpperCase()}</span></span>
                <small>{this.props.itemsCount + (this.props.itemsCount === 1 ? " item" : " items")}</small>
            </div>
        </div>);
    }
}