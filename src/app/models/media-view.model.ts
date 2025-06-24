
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
  public static displayInput(input: string): string {
    if (input) {
      return '(' + input + ')';
    }
    else {
      return '';
    }
  }
  // public static displayOrdinal(ordinal: string): string {
  //   if (ordinal) {
  //     return '(' + ordinal + ')';
  //   }
  //   else {
  //     return '';
  //   }
  // }
  public static displayWorking(working: string): string {
    if (Number(working) == 0) {
      return 'false';
    }
    else {
      return 'true';
    }
  }
}
