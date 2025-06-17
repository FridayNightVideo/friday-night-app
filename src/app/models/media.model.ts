

export class Media {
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
  public static displayLot(lot: string): string {
    if (lot) {
      return '(' + lot + ')';
    }
    else {
      return '';
    }
  }
  public static displayOrdinal(ordinal: string): string {
    if (ordinal) {
      return '(' + ordinal + ')';
    }
    else {
      return '';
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
  public static displayQuantity(quantity: number): string {
    if (quantity) {
      return 'x' + quantity;
    }
    else {
      return '';
    }
  }
  public static convertToBool(truth: string): string {
    let truthString = 'Yes';
    let truthValue = Number(truth);
    if (truthValue == 0) {
      truthString = 'No';
    }
    return truthString;
  }

  public static assign(m: Media | any) {
    const newObj = Object.assign(new Media(), m);

    return newObj;
  }
}
