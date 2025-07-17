export class MediaView {
    constructor(public id: number = 0,
                public media_type: string = '',
                public parent: string = '',
                public lot: string = '',
                public barcode: string = '',
                public ordinal: string = '',
                public quantity: number = 1,
                public media_condition: string = 'Unknown',
                public is_working: string = 'true',
                public title: string = ''
    ) {
    }
    public static addBrackets(input: string): string {
        if (input) {
            return '(' + input + ')';
        }
        else {
            return '';
        }
    }
    public static displayQuantity(numberOfDiscs: number): string {
        if (numberOfDiscs == 1) {
            return '(' + numberOfDiscs.toString() + ' disc)';
        }
        else {
            return '(' + numberOfDiscs.toString() + ' discs)';
        }
    }
    public static displayWorking(working: string): string {
        if (Number(working) == 0) {
            return 'false';
        }
        else {
            return 'true';
        }
    }
}
