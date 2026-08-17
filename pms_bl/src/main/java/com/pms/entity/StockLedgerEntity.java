package com.pms.entity;

import javax.persistence.*;
import com.pms.utility.StockTransactionType;

import lombok.Data;
import lombok.ToString;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Data
@ToString
@Table(name = "stock_ledger")
public class StockLedgerEntity {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "ledger_id")
	private Long ledgerId;

	@Column(name = "tenant_id", nullable = false)
	private Long tenantId;

	@Column(name = "branch_id", nullable = false)
	private Long branchId;

	@Column(name = "product_id", nullable = false)
	private Long productId;
	
	@Column(name = "product_name", nullable = false)
	private String productName;

	@Enumerated(EnumType.STRING)
	@Column(name = "transaction_type", nullable = false, length = 20)
	private StockTransactionType transactionType;


	@Column(name = "inQuantity", nullable = false, precision = 12, scale = 3)
	private BigDecimal in_quantity; // ALWAYS positive; service will add/subtract

	
	@Column(name = "outQuantity", nullable = false, precision = 12, scale = 3)
	private BigDecimal out_quantity; // ALWAYS positive; service will add/subtract

	
	@Column(name = "balance", nullable = false, precision = 12, scale = 3)
	private BigDecimal balance; // ALWAYS positive; service will add/subtract

	@Column(name = "unit_price", precision = 10, scale = 2)
	private BigDecimal unitPrice;

	@Column(name = "reference_no", length = 50)
	private String referenceNo;

	@Column(name = "remarks", length = 255)
	private String remarks;

	@Column(name = "transaction_time")
	private LocalDateTime transactionTime = LocalDateTime.now();

	
}
