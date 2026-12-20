
class Etapa {
    constructor() {
        this.xml = null;
        this.selector = document.querySelector("#archivoXML");
        this.selector.addEventListener("change", this.cargarArchivo.bind(this));
    }

    cargarArchivo() {
        const archivo = this.selector.files[0];
        if (!archivo) {
            return;
        }

        const lector = new FileReader();
        lector.addEventListener("load", function () {
            try {
                this.xml = $.parseXML(lector.result);
                this.procesarXML();
            } catch (error) {
                $("<p />").text("No se ha podido procesar el archivo XML.").appendTo("main");
            }
        }.bind(this));
        lector.readAsText(archivo);
    }

    obtenerTexto(selector) {
        return $(this.xml).find(selector).first().text().trim();
    }

    procesarXML() {
        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        const cargadorKML = new CargadorKML();
        cargadorKML.leerArchivoKML();

        this.limpiarSelector();
    }

    actualizarTitulo() {
        const numero = this.obtenerTexto("v\\:etapa > v\\:numero");
        const salida = this.obtenerTexto("v\\:etapa > v\\:ciudad_salida");
        const llegada = this.obtenerTexto("v\\:etapa > v\\:ciudad_llegada");
        const fecha = this.obtenerTexto("v\\:etapa > v\\:fecha");

        $("main > h2").text("Etapa " + numero + ": " + salida + " a " + llegada + " (" + fecha + ")");
    }

    generarInformacionGeneral() {
        const seccion = $("<section />");
        $("<h3 />").text("Datos").appendTo(seccion);
        const lista = $("<ul />").appendTo(seccion);

        const longitud = this.obtenerTexto("v\\:etapa > v\\:longitud");
        const desnivel = this.obtenerTexto("v\\:etapa > v\\:desnivel");
        const tiempoGanador = this.obtenerTexto("v\\:etapa > v\\:tiempo_ganador");
        const latitudSalida = this.obtenerTexto("v\\:coordenadas_salida > v\\:latitud");
        const longitudSalida = this.obtenerTexto("v\\:coordenadas_salida > v\\:longitud");
        const latitudLlegada = this.obtenerTexto("v\\:coordenadas_llegada > v\\:latitud");
        const longitudLlegada = this.obtenerTexto("v\\:coordenadas_llegada > v\\:longitud");

        $("<li />").text("Longitud: " + longitud + " km").appendTo(lista);
        $("<li />").text("Desnivel: " + desnivel + " m").appendTo(lista);
        $("<li />").text("Coordenadas de la salida: " + latitudSalida + ", " + longitudSalida).appendTo(lista);
        $("<li />").text("Coordenadas de la meta: " + latitudLlegada + ", " + longitudLlegada).appendTo(lista);
        $("<li />").text("Tiempo del ganador: " + tiempoGanador).appendTo(lista);

        $("<h4 />").text("Referencias").appendTo(seccion);
        const referencias = $("<ul />").appendTo(seccion);

        $(this.xml).find("v\\:referencia").each(function () {
            const titulo = $(this).attr("titulo");
            const url = $(this).text().trim();
            const elemento = $("<li />").appendTo(referencias);
            $("<a />").attr({
                href: url,
                target: "_blank"
            }).text(titulo).appendTo(elemento);
        });

        seccion.appendTo("main");
    }

    generarClasificaciones() {
        const seccion = $("<section />");
        $("<h3 />").text("Clasificaciones").appendTo(seccion);

        const clasificaciones = [
            { selector: "v\\:clasificacion_etapa", titulo: "Etapa" },
            { selector: "v\\:clasificacion_general", titulo: "General" },
            { selector: "v\\:clasificacion_equipos", titulo: "General por equipos" }
        ];

        clasificaciones.forEach(function (clasificacion) {
            $("<h4 />").text(clasificacion.titulo).appendTo(seccion);
            const lista = $("<ol />").appendTo(seccion);

            $(this.xml).find(clasificacion.selector).children().each(function () {
                const nombre = $(this).children("v\\:nombre").text().trim();
                const diferencia = $(this).children("v\\:diferencia_tiempo").text().trim();
                const texto = diferencia ? nombre + " (+" + diferencia + " s)" : nombre;

                $("<li />").text(texto).appendTo(lista);
            });
        }.bind(this));

        seccion.appendTo("main");
    }

    generarMultimedia() {
        const seccion = $("<section />");
        $("<h3 />").text("Multimedia").appendTo(seccion);

        $("<h4 />").text("Fotografías").appendTo(seccion);
        $(this.xml).find("v\\:fotografia").each(function () {
            const titulo = $(this).attr("titulo");
            $("<p />").text(titulo).appendTo(seccion);
            $("<img />").attr({
                src: $(this).text().trim(),
                alt: titulo
            }).appendTo(seccion);
        });

        $("<h4 />").text("Vídeos").appendTo(seccion);
        $(this.xml).find("v\\:video").each(function () {
            const titulo = $(this).attr("titulo");
            $("<p />").text(titulo).appendTo(seccion);
            $("<video />").attr({
                src: $(this).text().trim(),
                controls: "controls"
            }).appendTo(seccion);
        });

        $("<h4 />").text("Audios").appendTo(seccion);
        $(this.xml).find("v\\:sonido").each(function () {
            const titulo = $(this).attr("titulo");
            $("<p />").text(titulo).appendTo(seccion);
            $("<audio />").attr({
                src: $(this).text().trim(),
                controls: "controls"
            }).appendTo(seccion);
        });

        seccion.appendTo("main");
    }

    generarAltimetria() {
        const seccion = $("<section />");
        $("<h3 />").text("Altimetría").appendTo(seccion);

        $("<img />").attr({
            src: "XML/altimetria.svg",
            alt: "Perfil de altimetría de la etapa"
        }).appendTo(seccion);

        seccion.appendTo("main");
    }

    limpiarSelector() {
        $("label[for='archivoXML']").remove();
        $("#archivoXML").remove();
        $("#descargaXML").remove();
    }
}

class CargadorKML {
    constructor() {
        this.ruta_kml = "XML/etapa.kml";
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
    }

    async leerArchivoKML() {
        try {
            const respuesta = await fetch(this.ruta_kml);

            if (!respuesta.ok) {
                throw new Error("No se ha podido leer el archivo KML");
            }

            const contenido = await respuesta.text();
            this.xml = new DOMParser().parseFromString(contenido, "application/xml");

            if (this.xml.getElementsByTagName("parsererror").length > 0) {
                throw new Error("El archivo KML no contiene un XML válido");
            }

            this.procesarArchivoKML();
            this.insertarCapaKML();

        } catch (error) {
            const seccion = $("<section />");
            $("<h3 />").text("Mapa dinámico").appendTo(seccion);
            $("<p />").text("No se ha podido cargar el mapa de la etapa.").appendTo(seccion);
            seccion.appendTo("main");
        }
    }

    procesarArchivoKML() {
        const lineas = this.xml.getElementsByTagNameNS("*", "LineString");
        const coordenadas = lineas[0]
            .getElementsByTagNameNS("*", "coordinates")[0]
            .textContent.trim();

        this.puntos_kml = coordenadas.split(/\s+/).map(function (punto) {
            const valores = punto.split(",");
            return [Number(valores[1]), Number(valores[0])];
        });

        const marcas = this.xml.getElementsByTagNameNS("*", "Placemark");

        for (const marca of marcas) {
            const nombres = marca.getElementsByTagNameNS("*", "name");

            if (nombres.length > 0 && nombres[0].textContent.startsWith("Salida")) {
                const punto = marca.getElementsByTagNameNS("*", "Point")[0];
                const valores = punto
                    .getElementsByTagNameNS("*", "coordinates")[0]
                    .textContent.trim().split(",");

                this.salida = [Number(valores[1]), Number(valores[0])];
                break;
            }
        }
    }

    insertarCapaKML() {
        const seccion = $("<section />");
        $("<h3 />").text("Mapa dinámico").appendTo(seccion);

        const contenedor = $("<div />").appendTo(seccion);
        seccion.appendTo("main");

        const mapa = L.map(contenedor[0]);

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(mapa);

        const recorrido = L.polyline(this.puntos_kml, {
            color: "#8B0000",
            weight: 4
        }).addTo(mapa);

        L.marker(this.salida).addTo(mapa).bindPopup("Salida de la etapa");

        const limites = recorrido.getBounds();

        const diferenciaLatitud = Math.max(
            this.salida[0] - limites.getSouth(),
            limites.getNorth() - this.salida[0]
        );

        const diferenciaLongitud = Math.max(
            this.salida[1] - limites.getWest(),
            limites.getEast() - this.salida[1]
        );

        const limitesCentrados = L.latLngBounds(
            [
                this.salida[0] - diferenciaLatitud * 1.15,
                this.salida[1] - diferenciaLongitud * 1.15
            ],
            [
                this.salida[0] + diferenciaLatitud * 1.15,
                this.salida[1] + diferenciaLongitud * 1.15
            ]
        );

        mapa.setView(this.salida, mapa.getBoundsZoom(limitesCentrados));
    }
}

const etapa = new Etapa();
