
class Noticias {
    busqueda;
    url;
    apikey;

    constructor(busqueda, apikey) {
        this.busqueda = busqueda;
        this.apikey = apikey;
        this.url = "https://api.thenewsapi.com/v1/news/all";
    }

    async buscar() {
        const url = this.url
            + "?api_token=" + this.apikey
            + "&search=" + encodeURIComponent(this.busqueda)
            + "&language=es"
            + "&categories=sports";

        try {
            const respuesta = await fetch(url);

            if (!respuesta.ok) {
                throw new Error("No se han podido obtener las noticias");
            }

            const datos = await respuesta.json();
            this.procesarInformacion(datos);

        } catch (error) {
            $("<p />").text(error.message).appendTo("main > section");
        }
    }

    procesarInformacion(datos) {
        const seccion = $("main > section");

        if (datos.data.length === 0) {
            $("<p />")
                .text("No se han encontrado noticias.")
                .appendTo(seccion);
            return;
        }

        const lista = $("<ul />");

        for (let i = 0; i < datos.data.length; i++) {
            const noticia = datos.data[i];
            const elemento = $("<li />");
            const articulo = $("<article />");

            $("<h3 />")
                .text(noticia.title)
                .appendTo(articulo);

            $("<p />")
                .text(noticia.description)
                .appendTo(articulo);

            $("<a />")
                .attr("href", noticia.url)
                .text("Leer noticia: " + noticia.title)
                .appendTo(articulo);

            articulo.appendTo(elemento);
            elemento.appendTo(lista);
        }

        lista.appendTo(seccion);
    }
}

const noticias = new Noticias(
    '(("La Vuelta" | "Vuelta a España") + 2026) | "Lidl-Trek"',
    "E4mxdEPNRzBdppz8Eho9rWao2xVr6GNIKluzhEPm"
);

noticias.buscar();
