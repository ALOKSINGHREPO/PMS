package com.pms.utility;

import java.util.HashMap;
import java.util.Map;

public class MapUtil {

    public static Map<String, Object> mapOf(Object... pairs) {
        if (pairs == null || pairs.length % 2 != 0) {
            throw new IllegalArgumentException("pairs must be non-null and have an even number of elements");
        }
        Map<String, Object> map = new HashMap<>();
        for (int i = 0; i < pairs.length; i += 2) {
            map.put((String) pairs[i], pairs[i + 1]);
        }
        return map;
    }
}
