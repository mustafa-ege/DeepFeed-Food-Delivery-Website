package com.deepfeed.backend.config;

import org.hibernate.dialect.Dialect;
import org.hibernate.dialect.identity.IdentityColumnSupport;
import org.hibernate.dialect.identity.IdentityColumnSupportImpl;
import org.hibernate.query.sqm.function.FunctionContributor;
import org.hibernate.query.sqm.function.SqmFunctionRegistry;
import org.hibernate.query.sqm.function.StandardSQLFunction;
import org.hibernate.type.BasicTypeRegistry;
import org.hibernate.type.SqlTypes;
import org.hibernate.type.StandardBasicTypes;

public class CustomSQLiteDialect extends Dialect implements FunctionContributor {

    public CustomSQLiteDialect() {
        super();
        // SQLite-specific types
        registerColumnType(SqlTypes.INTEGER, "integer");
        registerColumnType(SqlTypes.VARCHAR, "text");
    }

    @Override
    public void initializeFunctionRegistry(SqmFunctionRegistry registry) {
        // Registering custom SQL functions
        registry.register("lower", new StandardSQLFunction("lower", StandardBasicTypes.STRING));
    }

    @Override
    public IdentityColumnSupport getIdentityColumnSupport() {
        return new IdentityColumnSupportImpl();
    }
}
