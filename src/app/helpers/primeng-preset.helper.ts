import {definePreset} from '@primeng/themes';
import Material from '@primeng/themes/material';

// preset for primeng datepicker and floatlabel for datepicker
const customPreset = definePreset(Material, {
    semantic: {
        primary: {
            50: '#005cbb',
            100: '#005cbb',
            200: '#005cbb',
            300: '#005cbb',
            400: '#005cbb',
            500: '#005cbb',
            600: '#005cbb',
            700: '#005cbb',
            800: '#005cbb',
            900: '#005cbb',
            950: '#005cbb',
        }
    },
    components: {
        floatlabel: {
            font: {
                weight: 'normal'
            },
            position: {
                x: '1em'
            }
        }
    }
});

export default customPreset;
