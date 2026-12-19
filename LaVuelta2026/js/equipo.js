class Ciclista {
    constructor(dorsal, nacionalidad, nacionalidadCodigo,
        nombre, apellidos, fechaNacimiento) {
        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nacionalidadCodigo = nacionalidadCodigo;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fechaNacimiento = fechaNacimiento;
    }

    getNombreCompleto() {
        return this.nombre + " - " + this.apellidos;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return this.fechaNacimiento + ", " + this.nacionalidad;
    }
}

class Equipo {
    nombre;
    codigoUci;
    pais;
    nombreDirectores;
    categoria;
    direccionWebOficial;

    constructor(nombre, codigoUci, pais) {
        this.nombre = nombre;
        this.codigoUci = codigoUci;
        this.pais = pais;
    }

    rellenarAtributos() {
        this.nombreDirectores = "MONFORT Maxime, DE JONGH Steven";
        this.categoria = "UCI WorldTeam";
        this.direccionWebOficial = "https://www.lavuelta.es/es/equipo/LTK/lidl-trek";
    }

    datosBasicos() {
        return this.nombre + " - " + this.codigoUci;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul>" +
            "<li>Directores del equipo: " + this.nombreDirectores + "</li>" +
            "<li>Categoria: " + this.categoria + "</li>" +
            "</ul>";
    }

    getPaginaWeb() {
        const section = document.querySelector("main section");
        const parrafo = document.createElement("p");
        const enlace = document.createElement("a");

        enlace.href = this.direccionWebOficial;
        enlace.textContent = "Ficha oficial del equipo en La Vuelta";

        parrafo.appendChild(enlace);
        section.appendChild(parrafo);
    }

    async leerEquipo() {
        const respuesta = await fetch("js/lavuelta.json");
        const datos = await respuesta.json();

        const equipoLeido = datos.equipos.find(
            equipo => equipo.codigo_uci === this.codigoUci
        );

        this.alinearCiclistas(equipoLeido);
        this.mostrarAlineacion();
    }

    alinearCiclistas(equipoLeido) {
        this.alineacion = [];

        equipoLeido.corredores.forEach(corredor => {
            const ciclista = new Ciclista(
                corredor.dorsal,
                corredor.nacionalidad,
                corredor.nacionalidad_codigo,
                corredor.nombre,
                corredor.apellidos,
                corredor.fecha_nacimiento
            );

            this.alineacion.push(ciclista);
        });
    }

    mostrarAlineacion() {
        const seccion = document.querySelector("main > section:last-of-type");

        this.alineacion.sort((a, b) => a.getDorsal() - b.getDorsal());

        this.alineacion.forEach(ciclista => {
            const contenido = "<article>" +
                "<h4>" + ciclista.getNombreCompleto() + "</h4>" +
                '<img src="multimedia/iconoGenericoCiclista.png" ' +
                'alt="Icono genérico de un ciclista" ' +
                'width="128" height="128" />' +
                "<p>Dorsal: " + ciclista.getDorsal() + "</p>" +
                "<p>" + ciclista.getInformacionAdicional() + "</p>" +
                "</article>";

            seccion.insertAdjacentHTML("beforeend", contenido);
        });
    }
}

const equipo = new Equipo("Lidl-Trek", "LTK", "Alemania");
equipo.rellenarAtributos();

const seccion = document.createElement("section");

const encabezado = document.createElement("h3");
encabezado.textContent = equipo.datosBasicos() + " - " + equipo.getPais();

seccion.appendChild(encabezado);

seccion.insertAdjacentHTML(
    "beforeend",
    equipo.getInformacionSecundaria()
);

const tituloEquipo = document.querySelector("main > h2");

tituloEquipo.insertAdjacentElement("afterend", seccion);

equipo.getPaginaWeb();
equipo.leerEquipo();
