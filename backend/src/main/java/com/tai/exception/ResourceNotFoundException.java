package com.tai.exception;

import java.util.Map;

public class ResourceNotFoundException extends RuntimeException {

    private static final Map<String, String> RESOURCE_NAMES_PL = Map.of(
            "Charge", "Naliczenie",
            "Flat", "Lokal",
            "Meter", "Licznik",
            "MeterReading", "Odczyt licznika",
            "Owner", "Lokator",
            "Payment", "Wpłata",
            "Rate", "Stawka",
            "User", "Użytkownik"
    );

    public ResourceNotFoundException(String resourceName, Long id) {
        super("Nie znaleziono: " + RESOURCE_NAMES_PL.getOrDefault(resourceName, resourceName) + " (id: " + id + ")");
    }

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
