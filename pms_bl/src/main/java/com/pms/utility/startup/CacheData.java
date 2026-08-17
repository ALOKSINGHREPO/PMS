package com.pms.utility.startup;

import java.util.HashMap;

import com.pms.utility.Globals;


/**
 * @author alok kumar
 * @since 30 Aug 2k24
 * @version v1.0.0.1
 */
public class CacheData {

	public void loadCacheData() {
		loadErrorCode();
	}

	private void loadErrorCode() {
		
		 HashMap<String, String> errCodes = new HashMap<String, String>();
		 errCodes.put("1002", "Invalid Operation");
		 errCodes.put("1003", "Mandatory Parameter Missing");
		 errCodes.put("1004", "Subscriber Authetication Failure");
		 errCodes.put("1005", "Internal Error");
		 errCodes.put("1006", "Invalid SessionId");
		 errCodes.put("1007", "BarAllActivity Enabled");
		 errCodes.put("1008", "AllowMOVOICE Disabled");
		 errCodes.put("1009", "AllowMTVOICE Disabled");
		 errCodes.put("1010", "AllowMOSMS Disabled");
		 errCodes.put("1011", "AllowMTSMS Disabled");
		 errCodes.put("1012", "MTCalledBarred ViaScreening");
		 errCodes.put("1013", "MOCalledBarred ViaScreening");
		 errCodes.put("2001", "Success");
		 errCodes.put("3110", "Tariff Not Defined for subscriber");
		 errCodes.put("3111", "CCRT Already done");
		 errCodes.put("4012", "Low Balance");
		 errCodes.put("5030", "Invalid subscriber");
		 Globals.errorCodeMap.putAll(errCodes);
	}
}
