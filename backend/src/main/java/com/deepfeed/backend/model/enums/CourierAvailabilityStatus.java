package com.deepfeed.backend.model.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum CourierAvailabilityStatus {
        AVAILABLE, UNAVAILABLE;

        @JsonCreator
        public static CourierAvailabilityStatus fromString(String value) {
                return value != null ? CourierAvailabilityStatus.valueOf(value.toUpperCase()) : null;
        }

        @JsonValue
        public String toJson() {
                return name().toUpperCase();
        }


}
