

export class Lot {
  constructor(public id: number = 0,
              public title: string = '',
              public lot_description: string = '',
              public aquisition_date: any = null,
              public cost: string = ''
  ) {
  }
  public static convertToDate(date: any): string {
    let dateObj = new Date(date);
    return dateObj.toLocaleDateString('en-GB');
  }

  public static assign(l: Lot | any) {
    l.aquisition_date.setHours(11);
    const newObj = Object.assign(new Lot(), l);

    return newObj;
  }
}
