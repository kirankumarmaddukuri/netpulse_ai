package com.networkmonitor.ruleengine;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RuleResult {

    private boolean alertTriggered;

    private List<String> triggeredRules;
}