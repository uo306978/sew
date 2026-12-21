class Formulario {
    puntuacion;

    constructor() {
        this.puntuacion = 0;

        const boton = document.querySelector('form button[type="submit"]');

        boton.addEventListener("click", this.analizar.bind(this));
    }

    analizar(event) {
        event.preventDefault();

        const form = event.target.closest("form");
        this.puntuacion = 0;

        const numeroEtapa = form.querySelector(
            'input[name="numeroEtapa"]'
        ).value;

        if (numeroEtapa == 1) {
            this.puntuacion++;
        }

        const fechaEtapa = form.querySelector(
            'input[name="fechaEtapa"]'
        ).value;

        if (fechaEtapa === "2026-08-22") {
            this.puntuacion++;
        }

        const lugarSalida = form.querySelector(
            'select[name="lugarSalida"]'
        ).value;

        if (lugarSalida === "Mónaco") {
            this.puntuacion++;
        }

        const lugarLlegada = form.querySelector(
            'select[name="lugarLlegada"]'
        ).value;

        if (lugarLlegada === "Mónaco") {
            this.puntuacion++;
        }

        const tipoEtapa = form.querySelector(
            'input[name="tipoEtapa"]:checked'
        );

        if (tipoEtapa !== null &&
            tipoEtapa.value === "contrarrelojIndividual") {
            this.puntuacion++;
        }

        const hitos = form.querySelectorAll(
            'input[name="hitos"]:checked'
        );

        if (hitos.length === 1 && hitos[0].value === "sinHitos") {
            this.puntuacion++;
        }

        this.dureza = form.querySelector(
            'input[name="dificultad"]'
        ).value;

        const longitud = form.querySelector(
            'input[name="longitud"]'
        ).value;

        if (longitud == 9.4) {
            this.puntuacion++;
        }

        const desnivel = form.querySelector(
            'input[name="desnivel"]'
        ).value;

        if (desnivel == 59) {
            this.puntuacion++;
        }

        this.descripcion = form.querySelector(
            'textarea[name="descripcion"]'
        ).value;

        this.usuario = form.querySelector(
            'input[name="nombreParticipante"]'
        ).value;

        this.calificar();
    }

    calificar() {
        let parrafo = document.querySelector("main form + p");

        if (parrafo === null) {
            parrafo = document.createElement("p");

            const formulario = document.querySelector("main form");
            formulario.insertAdjacentElement("afterend", parrafo);
        }

        parrafo.textContent = this.usuario +
            " has obtenido " + this.puntuacion +
            " puntos, la dureza que has asignado a la etapa es " +
            this.dureza + " y tu descripción " + this.descripcion;
    }
}

const formulario = new Formulario();