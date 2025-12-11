export class Media {
    constructor(public id: number = 0,
                public media_type: string = '',
                public parent: number = 0,
                public lot: number = 0,
                public barcode: string = '',
                public ordinal: string = '',
                public quantity: number = 1,
                public media_condition: string = 'Unknown',
                public is_working: boolean = true,
                public title: string = ''
    ) {
    }

    // function to assign values to Media object
    public static assign(m: Media | any) {
        const newObj = Object.assign(new Media(), m); // assigning media values to Media object

        return newObj; // returning Media object
    }
}
