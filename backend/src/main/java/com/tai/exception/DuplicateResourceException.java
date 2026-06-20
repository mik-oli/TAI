package com.tai.exception;

import java.util.Map;

public class DuplicateResourceException extends RuntimeException {

    private static final Map<String, String> RESOURCE_NAMES_PL = Map.of(
            "Flat", "Lokal",
            "User", "Użytkownik",
            "Meter", "Licznik",
            "Owner", "Lokator"
    );

    private static final Map<String, String> FIELD_NAMES_PL = Map.of(
            "email", "adresem e-mail",
            "serialNumber", "numerem seryjnym",
            "buildingNumber/flatNumber", "numerem budynku i lokalu",
            "payerCode", "kodem płatnika"
    );

    public DuplicateResourceException(String resourceName, String fieldName, Object fieldValue) {
        super(RESOURCE_NAMES_PL.getOrDefault(resourceName, resourceName) + " z " + FIELD_NAMES_PL.getOrDefault(fieldName, fieldName) + " \"" + fieldValue + "\" już istnieje");
    }
}
