package com.tai.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GenerateChargesResult {

    private int chargesCreated;
    private List<String> skippedPeriods;
}
