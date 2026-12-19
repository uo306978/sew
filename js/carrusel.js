
class Carrusel {
    busqueda;
    actual;
    maximo;
    datos;
    fotografias;
    imagen;

    constructor(busqueda) {
        this.busqueda = busqueda;
        this.actual = 0;
        this.maximo = 4;
        this.fotografias = [];
    }


    getFotografias() {
        const flickrAPI = "https://api.flickr.com/services/feeds/photos_public.gne?jsoncallback=?";

        $.getJSON(flickrAPI, {
            tags: this.busqueda,
            tagmode: "any",
            format: "json"
        }).done(function (datos) {
            this.datos = datos;
            this.procesarJSONFotografias();
            this.mostrarFotografias();
        }.bind(this));
    }


    procesarJSONFotografias() {
        this.fotografias = [];

        $.each(this.datos.items, function (i, item) {
            const url = item.media.m.replace("_m.jpg", "_z.jpg");

            if (!this.fotografias.includes(url)) {
                this.fotografias.push(url);
            }

            if (this.fotografias.length === this.maximo + 1) {
                return false;
            }
        }.bind(this));
    }



    mostrarFotografias() {
        if (this.fotografias.length > 0) {
            const articulo = $("<article />");

            $("<h2 />").text("Instantáneas de LaVuelta").appendTo(articulo);

            this.imagen = $("<img />")
                .attr("src", this.fotografias[this.actual])
                .attr("alt", "Fotografía de " + this.busqueda)
                .appendTo(articulo);

            $("main > section").before(articulo);

            setInterval(this.cambiarFotografia.bind(this), 3000);
        }
    }


    cambiarFotografia() {
        if (this.actual < this.maximo &&
            this.actual < this.fotografias.length - 1) {
            this.actual++;
        } else {
            this.actual = 0;
        }

        this.imagen.attr("src", this.fotografias[this.actual]);
    }


}
