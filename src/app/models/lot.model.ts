export class Lot {
    constructor(public id: number = 0,
                public title: string = '',
                public lot_description: string = '',
                public acquisition_date: any = null,
                public cost: string = ''
    ) {
    }

    // function to display lot dates on pages
    public static formatAcquisitionDate(date: string): string {
        // checking for non-empty date value
        if (date) {
            let dateObj = new Date(date); // creating new date object from date string
            return dateObj.toLocaleDateString('en-GB'); // returning date as string in day-month-year order
        }
        else {
            return ''; // returning empty string if empty date string was provided as parameter
        }
    }

    // function to display cost of lot view cards
    public static displayCost(cost: string): string {
        if (cost) {
            return '(' + cost + ')'; // if non-empty cost value provided as parameter then return cost value surrounded by brackets
        }
        else {
            return ''; // returning empty string if empty cost value was provided as parameter
        }
    }

    // function to assign values to Lot object
    public static assign(l: Lot | any) {
        l.title = l.title.trim(); // removing leading and trailing whitespace from title value as a neater way to be stored in database
        if (l.acquisition_date) {
            l.acquisition_date.setHours(11); // changing to utc time as that is format that is stored in database
        }
        if (!l.cost) {
            l.cost = null; // setting cost value to null, if it is a falsy value, as that is how it will be stored in database
        }
        if (l.cost) {
            l.cost = l.cost.trim(); // removing leading and trailing whitespace from cost value as a neater way to be stored in database
        }
        if (l.lot_description) {
            l.lot_description = l.lot_description.trim(); // removing leading and trailing whitespace from description value as a neater way to be stored in database and for check of if it is an empty value
            if (!l.lot_description) {
                l.lot_description = null; // setting description value to null, if it is a falsy value, as that is how it will be stored in database
            }
        }
        const newObj = Object.assign(new Lot(), l); // assigning lot values to Lot object

        return newObj; // returning Lot object
    }
}
