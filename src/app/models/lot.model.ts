export class Lot {
    constructor(public id: number = 0,
                public title: string = '',
                public lot_description: string = '',
                public acquisition_date: any = null,
                public cost: string = ''
    ) {
    }
    public static formatAcquisitionDate(date: string): string {
        if (date) {
            let dateObj = new Date(date);
            return dateObj.toLocaleDateString('en-GB');
        }
        else {
            return '';
        }
    }
    public static displayCost(cost: string): string {
        if (cost) {
            return '(' + cost + ')';
        }
        else {
            return '';
        }
    }

    public static assign(l: Lot | any) {
        l.title = l.title.trim();
        if (l.acquisition_date) {
            l.acquisition_date.setHours(11);
        }
        if (!l.cost) {
            l.cost = null;
        }
        if (l.cost) {
            l.cost = l.cost.trim();
        }
        if (l.lot_description) {
            l.lot_description = l.lot_description.trim();
            if (!l.lot_description) {
                l.lot_description = null;
            }
        }
        const newObj = Object.assign(new Lot(), l);

        return newObj;
    }
}
