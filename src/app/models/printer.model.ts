export class Printer {
  constructor(public name: string = '',
              public endpoint: string = '',
              public showEndpoints: boolean = false
  ) {
  }
  public static assign(p: Printer | any) {
    const newObj = Object.assign(new Printer(), p);

    return newObj;
  }
}
