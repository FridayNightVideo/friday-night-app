export class Media {
    constructor(public id: number = 0,
                public media_type: string = '',
                public parent: number = 0,
                public lot: number = 0,
                public barcode: string = '',
                public ordinal: string = '',
                public quantity: number = 1,
                public media_condition: string = 'Unknown',
                public is_working: string = 'true',
                public title: string = ''
    ) {
    }
    public static assign(m: Media | any) {
        const newObj = Object.assign(new Media(), m);

        return newObj;
    }
}
