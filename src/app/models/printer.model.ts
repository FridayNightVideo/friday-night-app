export class Printer {
  constructor(public name: string = '',
              public endpoint: string = '',
              public showEndpoints: boolean = false
  ) {
  }

  // function to assign values to Printer object
  public static assign(p: Printer | any) {
    const newObj = Object.assign(new Printer(), p); // assigning printer values to Printer object

    return newObj; // returning Printer object
  }
}
