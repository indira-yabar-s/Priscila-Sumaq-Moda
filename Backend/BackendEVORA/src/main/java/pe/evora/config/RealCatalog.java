package pe.evora.config;

import pe.evora.model.enums.GarmentStyle;

import java.util.List;

/**
 * Las 17 prendas reales de Priscila Sumaq Moda (fuente: fotos-tienda/editadas/catalogo.md).
 * Las fotos viven en el frontend: Fronted/EVORA-APP/public/prendas/{carpeta}/01.jpg, 02.jpg...
 * (la 01 es la portada). Los datos "por confirmar" van en null/vacio: no se inventan.
 * Los precios son PROVISIONALES: se corrigen desde el panel (Prendas).
 */
public final class RealCatalog {

    private RealCatalog() {}

    /**
     * @param size    talla tal cual; "" = por confirmar (no se muestra)
     * @param brand   null = por confirmar
     * @param price   provisional
     */
    public record Item(String folder, String name, String category, GarmentStyle style, String size,
                       String brand, String price, int photos, String description) {}

    public static final String VESTIDOS = "vestidos";
    public static final String BLUSAS = "blusas";
    public static final String BODIES = "bodies";

    private static final GarmentStyle T = GarmentStyle.TRENDING;
    private static final GarmentStyle C = GarmentStyle.CLASSIC;

    public static final List<Item> ITEMS = List.of(
            new Item("01-vestido-verde-floral", "Vestido midi verde floral", VESTIDOS, C, "M", null, "49.00", 3,
                    "Vestido midi verde con estampado de hojas blancas. Su escote cruzado y el lazo al costado marcan la cintura, y la falda amplia cae con mucho movimiento. Elegante para el día o un evento."),
            new Item("02-vestido-rosa-estampado", "Vestido rosado estampado", VESTIDOS, T, "M", null, "35.00", 2,
                    "Vestido rosado de tiras con estampado y banda fucsia que estiliza la figura. Fresco, alegre y cómodo, con cintura suelta. Ideal para el verano."),
            new Item("03-blusa-dorada-transparente", "Blusa dorada transparente", BLUSAS, T, "S", null, "29.00", 3,
                    "Blusa tipo poncho en tono dorado, transparente y con puntitos que brillan con la luz. Va encima de un top o vestido negro para una salida de noche con estilo."),
            new Item("04-blusa-larga-piton", "Blusa larga estampado pitón", BLUSAS, T, "XS", null, "29.00", 3,
                    "Blusa larga sin mangas con estampado pitón en azul y lila sobre blanco. Su corte asimétrico la hace diferente y la gasa ligera la vuelve muy fresca. Queda linda con falda o leggings. Material: gasa."),
            new Item("05-blusa-rosa-volantes", "Blusa rosa con volantes", BLUSAS, T, "S", null, "25.00", 3,
                    "Blusa rosa palo de tiritas con hombros descubiertos y volante suave. Tela delgada y súper fresca, ideal para el calor. Combina con falda, short o jean."),
            new Item("06-vestido-blanco-lunares", "Vestido blanco de lunares", VESTIDOS, C, "M", null, "45.00", 3,
                    "Vestido blanco de lunares negros con cuello de volante y botones al frente, de estilo retro y romántico. Tiene doble capa, así que no transparenta. Perfecto para una reunión o un almuerzo especial."),
            new Item("07-vestido-celeste-strapless", "Vestido celeste strapless bordado", VESTIDOS, T, "M", null, "39.00", 1,
                    "Vestido celeste strapless, liviano, con flores bordadas en la basta y bolsillos. Cómodo y fresco para pasear de día."),
            new Item("08-vestido-azul-marino", "Vestido azul marino con lazo", VESTIDOS, C, "M", null, "39.00", 2,
                    "Vestido corto azul marino con ribetes y lazo blanco de estilo marinero. Sencillo y elegante, sirve para la oficina o una salida casual."),
            new Item("09-body-camisero-blanco", "Body camisero blanco", BODIES, C, "M", "Lipslide", "29.00", 2,
                    "Body camisero blanco con bolsillos al pecho. Al ser body, se queda en su sitio dentro de jeans o falda. Un básico que combina con todo."),
            new Item("10-blusa-malva-hombros", "Blusa malva hombros descubiertos", BLUSAS, T, "L", "Miss Chievous", "29.00", 3,
                    "Blusa malva con hombros descubiertos y lacitos en las mangas. Su caída suave y el tono delicado la hacen femenina y fácil de llevar. Material: 100% poliéster."),
            new Item("11-body-camisero-mostaza", "Body camisero mostaza", BODIES, T, "L (EU 40/42, US 8/10)", "Shein", "29.00", 3,
                    "Body camisero mostaza con bolsillos al pecho y mangas dobladas. Un color de moda que da vida a cualquier jean o falda, y no se sale al moverte."),
            new Item("12-blusa-campesina-mostaza", "Blusa campesina mostaza bordada", BLUSAS, C, "S", "Dolan", "29.00", 2,
                    "Blusa campesina mostaza con bordado blanco en el escote. Suelta y fresca, con un toque artesanal. Combina con jeans o shorts."),
            new Item("13-vestido-malla-blanca", "Vestido mini de malla blanca", VESTIDOS, T, "S", null, "39.00", 2,
                    "Vestido mini de malla blanca con forro crema y tiritas, ajustado al cuerpo. Atrevido y muy de tendencia para una salida o una fiesta. Material: 95% poliéster, 5% spandex."),
            new Item("14-blusa-negra-florecitas", "Blusa negra con florecitas", BLUSAS, C, "XL", null, "29.00", 1,
                    "Blusa negra con florecitas, nueva con etiqueta. Un clásico romántico que queda bien con jean o pantalón de vestir."),
            new Item("15-blusa-gris-bordada", "Blusa gris con pechera bordada", BLUSAS, C, "XS", "Mossimo Supply Co.", "29.00", 3,
                    "Blusa gris con pechera bordada en colores vivos. Original y cómoda para el día a día."),
            new Item("16-vestido-celeste-flores", "Mini vestido celeste de flores", VESTIDOS, T, "S", null, "35.00", 2,
                    "Mini vestido celeste de flores pequeñas con falda de vuelo. Coqueto y fresco para el verano."),
            new Item("17-blusa-azul-panel", "Blusa azul marino con panel fruncido", BLUSAS, C, "", null, "29.00", 2,
                    "Blusa azul marino con panel central fruncido estampado que estiliza. Elegante para la oficina o una cena.")
    );

    /** Ruta de la foto n (1, 2, 3...) de una prenda, como la sirve el frontend. */
    public static String photo(Item item, int n) {
        return "/prendas/" + item.folder() + "/" + String.format("%02d", n) + ".jpg";
    }
}
