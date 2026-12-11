package pe.evora;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@ConfigurationPropertiesScan // lee la clase AppProperties (prefijo "app." del application.properties)
@EnableScheduling            // activa las tareas programadas (cancelar pedidos vencidos)
public class EvoraApplication {

    public static void main(String[] args) {
        SpringApplication.run(EvoraApplication.class, args);
    }
}
