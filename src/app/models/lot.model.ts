

export class Lot {
  constructor(public id: number = 0,
              public title: string = '',
              public lot_description: string = '',
              public aquisition_date: any = null,
              public cost: string = ''
  ) {
  }

  public static assign(l: Lot | any) {
    const newObj = Object.assign(new Lot(), l);

    return newObj;
  }
}
