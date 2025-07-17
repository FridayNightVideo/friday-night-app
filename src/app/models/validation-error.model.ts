export class ValidationError {
    constructor(
        public message: string = '',
        public status: string = '',
        public validation_errors: { [id: string]: string[] } = {}
    ) {
    }
}
