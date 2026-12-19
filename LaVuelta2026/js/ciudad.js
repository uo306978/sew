class Ciudad {
    nombre;
    pais;
    gentilicio;
    poblacion;
    latitud;
    longitud;
    xml;
    temperatura;
    sensacionTermica;
    humedad;
    presion;
    velocidadViento;
    direccionViento;
    amanecer;
    atardecer;
    icono;
    descripcion;

    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
    }

    rellenarAtributos() {
        this.poblacion = 38000;
        this.latitud = 43.739237;
        this.longitud = 7.427571;
    }

    getInformacionSecundaria() {
        return "<ul>" +
            "<li>Gentilicio: " + this.gentilicio + "</li>" +
            "<li>Población: " + this.poblacion + "</li>" +
            "</ul>";
    }

    escribeCoordenadas() {
        const seccion = document.querySelector("main section");
        const parrafo = document.createElement("p");

        const texto = document.createTextNode(
            "Coordenadas: " + this.latitud + ", " + this.longitud
        );

        parrafo.appendChild(texto);
        seccion.appendChild(parrafo);
    }

    getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getMeteorologia(apikey) {
        const url = "https://api.openweathermap.org/data/2.5/weather?lat="
            + this.latitud
            + "&lon=" + this.longitud
            + "&mode=xml"
            + "&units=metric"
            + "&lang=es"
            + "&APPID=" + apikey;

        $.ajax({
            dataType: "xml",
            url: url,
            method: "GET",
            success: function (datos) {
                this.xml = datos;
                this.procesarXML();
                this.mostrarMeteorologia();
            }.bind(this),
            error: function () {
                $("<p />")
                    .text("No se ha podido obtener la información meteorológica.")
                    .appendTo("main");
            }
        });
    }

    procesarXML() {
        this.temperatura = $("temperature", this.xml).attr("value");
        this.sensacionTermica = $("feels_like", this.xml).attr("value");
        this.humedad = $("humidity", this.xml).attr("value");
        this.presion = $("pressure", this.xml).attr("value");
        this.velocidadViento = $("speed", this.xml).attr("value");
        this.direccionViento = $("direction", this.xml).attr("value");

        const salidaSol = $("sun", this.xml).attr("rise");
        const puestaSol = $("sun", this.xml).attr("set");
        const minutosZonaHoraria = new Date().getTimezoneOffset();

        this.amanecer = new Date(
            Date.parse(salidaSol) - minutosZonaHoraria * 60 * 1000
        ).toLocaleTimeString("es-ES");

        this.atardecer = new Date(
            Date.parse(puestaSol) - minutosZonaHoraria * 60 * 1000
        ).toLocaleTimeString("es-ES");

        this.icono = $("weather", this.xml).attr("icon");
        this.descripcion = $("weather", this.xml).attr("value");
    }

    mostrarMeteorologia() {
        const seccion = $("<section />");
        const fecha = new Date();

        let dia = fecha.getDate();
        let mes = fecha.getMonth() + 1;
        const anio = fecha.getFullYear();

        if (dia < 10) {
            dia = "0" + dia;
        }

        if (mes < 10) {
            mes = "0" + mes;
        }

        $("<h3 />")
            .text("El tiempo meteorológico hoy ("
                + dia + "/" + mes + "/" + anio + ")")
            .appendTo(seccion);

        $("<img />")
            .attr("src", "https://openweathermap.org/img/wn/"
                + this.icono + "@2x.png")
            .attr("alt", this.descripcion)
            .appendTo(seccion);

        const lista = $("<ul />");

        $("<li />").text("Temperatura actual: "
            + this.temperatura + " °C").appendTo(lista);

        $("<li />").text("Sensación térmica: "
            + this.sensacionTermica + " °C").appendTo(lista);

        $("<li />").text("Humedad: "
            + this.humedad + " %").appendTo(lista);

        $("<li />").text("Presión atmosférica: "
            + this.presion + " hPa").appendTo(lista);

        $("<li />").text("Velocidad del viento: "
            + this.velocidadViento + " m/s").appendTo(lista);

        $("<li />").text("Dirección del viento: "
            + this.direccionViento + " grados").appendTo(lista);

        $("<li />").text("Hora de salida del sol: "
            + this.amanecer).appendTo(lista);

        $("<li />").text("Hora de puesta del sol: "
            + this.atardecer).appendTo(lista);

        lista.appendTo(seccion);
        seccion.appendTo("main");
    }
}

const ciudad = new Ciudad("Mónaco", "Mónaco", "Monegasco");
ciudad.rellenarAtributos();

const seccion = document.createElement("section");

const encabezado = document.createElement("h3");
encabezado.textContent = ciudad.getCiudad() + " - " + ciudad.getPais();

seccion.appendChild(encabezado);

seccion.insertAdjacentHTML(
    "beforeend",
    ciudad.getInformacionSecundaria()
);

const tituloMeteorologia = document.querySelector("main > h2");

tituloMeteorologia.insertAdjacentElement("afterend", seccion);

ciudad.escribeCoordenadas();
ciudad.getMeteorologia("d81e135054ee37be8abf072e51b4dca7");
