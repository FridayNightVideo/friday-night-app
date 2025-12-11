export class MediaView {
    constructor(public id: number = 0,
                public media_type: string = '',
                public parent: string = '',
                public lot: string = '',
                public barcode: string = '',
                public ordinal: string = '',
                public quantity: number = 1,
                public media_condition: string = 'Unknown',
                public is_working: boolean = true,
                public title: string = ''
    ) {
    }

    // function to add brackets to media values that will be displayed
    public static addBrackets(input: string): string {
        if (input) {
            return '(' + input + ')'; // if non-empty value provided as parameter then return value surrounded by brackets
        }
        else {
            return '';
        }
    }

    // function to display the quantity value for a media
    public static displayQuantity(numberOfDiscs: number): string {
        if (numberOfDiscs == 1) {
            return numberOfDiscs.toString() + ' disc'; // returning the number of discs value followed by 'disc' for only one disc
        }
        else {
            return numberOfDiscs.toString() + ' discs'; // returning the number of discs value followed by 'discs' for more than one disc
        }
    }

    // function to display the is_working value for a media
    public static displayWorking(isWorking: boolean): string {
        // capitalising the first letter of the boolean value and returning a string for ease of displaying is_working value
        if (isWorking) {
            return 'True';
        }
        else {
            return 'False';
        }
    }
}
